import fs from "fs";
import path from "path";
import { get, put, BlobNotFoundError } from "@vercel/blob";
import { products as seedProducts, type Product } from "@/data/products";
import bundledStore from "../../data/store.json";

export type Client = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  createdAt: string;
};

export type OrderStatus = "new" | "prepared" | "sent";

type Line = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
};
export type Order = {
  items?: Line[];
  id: string;
  clientId: string;
  productId: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  total: number;
  createdAt: string;
  status: OrderStatus;
  email: string;
  phone: string;
  confirmed: boolean;
};

export type AnalyticsPeriod = "all" | "week" | "month";

export type Settings = {
  loyaltyMinOrders: number;
  loyaltyMinSpend: number;
};

export type StoreData = {
  products: Product[];
  clients: Client[];
  orders: Order[];
  settings: Settings;
};

export type ClientSummary = Client & {
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string | null;
  loyal: boolean;
  pendingCount: number;
};

const localPath = path.join(process.cwd(), "data", "store.local.json");
const remotePath = "marrakisse-store.json";

function hasRemoteStore() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
  );
}

// Keep the revision outside the shop data serialized to disk and sent to clients.
const revisions = new WeakMap<StoreData, string>();

function normalize(parsed: Partial<StoreData> | null | undefined): StoreData {
  return {
    products: parsed?.products?.length ? parsed.products : seedProducts,
    clients: parsed?.clients ?? [],
    orders: (parsed?.orders ?? []).map((order) => ({
      ...order,
      status: normalizeStatus(order.status),
      email: order.email ?? "",
      phone: order.phone ?? "",
      confirmed: order.confirmed === true,
    })),
    settings: {
      loyaltyMinOrders: parsed?.settings?.loyaltyMinOrders ?? 2,
      loyaltyMinSpend: parsed?.settings?.loyaltyMinSpend ?? 300,
    },
  };
}

function loadLocal(): StoreData {
  if (!fs.existsSync(localPath))
    return normalize(structuredClone(bundledStore) as StoreData);
  return normalize(JSON.parse(fs.readFileSync(localPath, "utf8")) as StoreData);
}

async function readRemote(): Promise<StoreData | null> {
  try {
    const result = await get(remotePath, {
      access: "private",
      useCache: false,
    });
    if (!result) return null;
    if (result.statusCode !== 200 || !result.stream)
      throw new Error("Store unavailable.");
    const text = await new Response(result.stream).text();
    const store = normalize(JSON.parse(text) as StoreData);
    revisions.set(store, result.blob.etag);
    return store;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
}

async function writeRemote(store: StoreData) {
  const revision = revisions.get(store);
  const saved = await put(remotePath, JSON.stringify(store), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: Boolean(revision),
    ifMatch: revision,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  revisions.set(store, saved.etag);
}

export async function readStore(): Promise<StoreData> {
  if (hasRemoteStore()) {
    const remote = await readRemote();
    if (remote) return remote;
    const seeded = normalize(structuredClone(bundledStore) as StoreData);
    await writeRemote(seeded);
    return seeded;
  }
  return loadLocal();
}

export async function writeStore(store: StoreData) {
  if (hasRemoteStore()) {
    await writeRemote(store);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error("Order storage is not configured.");
  }
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  const temporary = localPath + "." + crypto.randomUUID();
  fs.writeFileSync(temporary, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, localPath);
}

export async function getProducts(): Promise<Product[]> {
  return (await readStore()).products;
}

export async function getVisibleProducts(): Promise<Product[]> {
  return (await getProducts()).filter((product) => !product.hidden);
}

export async function getProductFromStore(
  slug: string,
): Promise<Product | undefined> {
  return (await getVisibleProducts()).find((product) => product.slug === slug);
}

export function isLoyal(
  orderCount: number,
  totalSpent: number,
  settings: Settings,
) {
  return (
    orderCount >= settings.loyaltyMinOrders ||
    totalSpent >= settings.loyaltyMinSpend
  );
}

export function summarizeClients(store: StoreData): ClientSummary[] {
  return store.clients
    .map((client) => {
      const orders = store.orders.filter(
        (order) => order.clientId === client.id,
      );
      const confirmed = orders.filter((order) => order.confirmed);
      const totalSpent = confirmed.reduce((sum, order) => sum + order.total, 0);
      const lastOrderAt = orders.reduce<string | null>((latest, order) => {
        if (!latest || order.createdAt > latest) return order.createdAt;
        return latest;
      }, null);

      return {
        ...client,
        orderCount: confirmed.length,
        totalSpent,
        lastOrderAt,
        loyal: isLoyal(confirmed.length, totalSpent, store.settings),
        pendingCount: orders.length - confirmed.length,
      };
    })
    .sort((a, b) => (b.lastOrderAt ?? "").localeCompare(a.lastOrderAt ?? ""));
}

export async function getLoyaltyByPhone(phoneInput: string) {
  const phone = digits(phoneInput);
  if (phone.length < 8 || phone.length > 15) {
    return { error: "Enter a valid phone number." as const, loyalty: null };
  }

  const store = await readStore();
  const summary = summarizeClients(store).find(
    (client) => client.phone === phone,
  );
  if (!summary || (summary.orderCount < 1 && summary.pendingCount < 1)) {
    return { error: null, loyalty: null };
  }

  return {
    error: null,
    loyalty: {
      name: summary.name,
      phone: summary.phone,
      orderCount: summary.orderCount,
      totalSpent: summary.totalSpent,
      loyal: summary.loyal,
      minOrders: store.settings.loyaltyMinOrders,
      minSpend: store.settings.loyaltyMinSpend,
    },
  };
}

export async function getAnalytics(
  period: AnalyticsPeriod = "all",
  store?: StoreData,
) {
  const data = store ?? (await readStore());
  const clients = summarizeClients(data);
  const orders = ordersInPeriod(data.orders, period);
  const confirmed = orders.filter((order) => order.confirmed);
  const revenue = confirmed.reduce((sum, order) => sum + order.total, 0);

  return {
    revenue,
    orderCount: confirmed.length,
    clientCount: clients.length,
    loyalCount: clients.filter((client) => client.loyal).length,
    settings: data.settings,
    products: data.products.map((product) => {
      const productOrders = confirmed.flatMap((order) =>
        (order.items ?? [{ ...order, name: order.productName }]).filter(
          (line) => line.productId === product.id,
        ),
      );
      return {
        id: product.id,
        name: product.name,
        orders: productOrders.length,
        units: productOrders.reduce((sum, order) => sum + order.quantity, 0),
        revenue: productOrders.reduce((sum, order) => sum + order.total, 0),
      };
    }),
    recent: [...orders]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 12)
      .map((order) => ({
        ...order,
        clientName:
          data.clients.find((client) => client.id === order.clientId)?.name ??
          "Client",
        clientPhone:
          order.phone ||
          data.clients.find((client) => client.id === order.clientId)?.phone ||
          "",
      })),
  };
}

function normalizeStatus(status: string | undefined): OrderStatus {
  if (status === "prepared" || status === "sent") return status;
  return "new";
}

function startOfWeek(now: Date) {
  const day = now.getDay();
  const mondayOffset = day === 0 ? 6 : day - 1;
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - mondayOffset,
  );
}

export function ordersInPeriod(
  orders: Order[],
  period: AnalyticsPeriod,
  now = new Date(),
) {
  if (period === "all") return orders;
  const start =
    period === "month"
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : startOfWeek(now);
  return orders.filter((order) => new Date(order.createdAt) >= start);
}

function digits(value: string) {
  return value.replace(/\D/g, "");
}

export async function recordOrder(input: {
  name: string;
  phone: string;
  email: string;
  productId: string;
  items?: { productId: string; quantity: number; unitPrice?: number }[];
  quantity: number;
}) {
  const name = input.name.trim().slice(0, 80);
  const phone = digits(input.phone);
  const email = input.email.trim().toLowerCase().slice(0, 120);

  if (name.length < 2) throw new Error("Enter your name.");
  if (phone.length < 8 || phone.length > 15)
    throw new Error("Enter a valid phone number.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Enter a valid email.");
  const requested = input.items ?? [
    { productId: input.productId, quantity: input.quantity },
  ];
  if (!Array.isArray(requested) || !requested.length || requested.length > 50)
    throw new Error("Invalid basket.");
  const store = await readStore();
  const seen = new Set<string>();
  const items = requested.map(({ productId, quantity, unitPrice }) => {
    const product = store.products.find((p) => p.id === productId && !p.hidden);
    if (
      !product ||
      seen.has(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 20
    )
      throw new Error("Invalid item.");
    if (unitPrice !== undefined && product.price !== unitPrice)
      throw new Error("Price changed.");
    seen.add(productId);
    return {
      productId,
      quantity,
      unitPrice: product.price,
      name: product.name,
      total: product.price * quantity,
    };
  });
  const first = items[0];
  const bundle = items.length > 1;
  const total = items.reduce((sum, line) => sum + line.total, 0);
  let client = store.clients.find((item) => item.phone === phone);
  if (!client) {
    client = {
      id: `client-${Date.now()}`,
      name,
      phone,
      email,
      createdAt: new Date().toISOString(),
    };
    store.clients.push(client);
  } else {
    client.name = name;
    client.email = email;
  }

  const order: Order = {
    id: `order-${Date.now()}`,
    clientId: client.id,
    items,
    productId: bundle ? "ritual-set" : first.productId,
    productName: bundle
      ? items.map((i) => i.quantity + " × " + i.name).join(" + ")
      : first.name,
    productImage: store.products.find((p) => p.id === first.productId)!.image,
    quantity: bundle ? 1 : first.quantity,
    unitPrice: bundle ? total : first.unitPrice,
    total,
    createdAt: new Date().toISOString(),
    status: "new",
    email,
    phone,
    confirmed: false,
  };
  store.orders.push(order);
  await writeStore(store);

  const summary = summarizeClients(store).find((item) => item.id === client.id);
  return {
    order,
    loyalty: {
      name: summary?.name ?? client.name,
      phone: summary?.phone ?? client.phone,
      orderCount: summary?.orderCount ?? 0,
      totalSpent: summary?.totalSpent ?? 0,
      loyal: summary?.loyal ?? false,
      minOrders: store.settings.loyaltyMinOrders,
      minSpend: store.settings.loyaltyMinSpend,
    },
  };
}

function slugify(value: string) {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return slug || `product-${Date.now()}`;
}

export async function addProduct(input: {
  name: string;
  subtitle: string;
  tagline: string;
  description: string;
  howToUse: string;
  benefits: string[];
  price: number;
  image: string;
  arabicName?: string;
}) {
  const name = input.name.trim();
  if (!name) throw new Error("Enter a product name.");
  if (!input.image) throw new Error("Add a product image.");

  const store = await readStore();
  let slug = slugify(name);
  if (store.products.some((product) => product.slug === slug)) {
    slug = `${slug}-${Date.now()}`;
  }

  store.products.push({
    id: `product-${Date.now()}`,
    slug,
    name,
    arabicName: input.arabicName?.trim() || undefined,
    subtitle: input.subtitle.trim(),
    tagline: input.tagline.trim(),
    description: input.description.trim(),
    howToUse: input.howToUse.trim(),
    benefits: input.benefits.filter(Boolean),
    price: Math.max(0, input.price),
    image: input.image,
    accent: "#0d5c75",
  });
  await writeStore(store);
}

export async function updateProduct(id: string, patch: Partial<Product>) {
  const store = await readStore();
  const product = store.products.find((item) => item.id === id);
  if (!product) throw new Error("Product not found.");

  if (patch.name !== undefined)
    product.name = patch.name.trim() || product.name;
  if (patch.arabicName !== undefined) {
    product.arabicName = patch.arabicName.trim() || undefined;
  }
  if (patch.subtitle !== undefined) product.subtitle = patch.subtitle;
  if (patch.tagline !== undefined) product.tagline = patch.tagline;
  if (patch.description !== undefined) product.description = patch.description;
  if (patch.howToUse !== undefined) product.howToUse = patch.howToUse;
  if (patch.price !== undefined && Number.isFinite(patch.price)) {
    product.price = Math.max(0, patch.price);
  }
  if (patch.benefits) product.benefits = patch.benefits.filter(Boolean);
  if (patch.image && /^\/products\/[A-Za-z0-9._-]+$/.test(patch.image)) {
    product.image = patch.image;
  }
  if (patch.hidden !== undefined) product.hidden = patch.hidden;

  await writeStore(store);
}

export async function setProductHidden(id: string, hidden: boolean) {
  await updateProduct(id, { hidden });
}

export async function setOrderStatus(id: string, status: OrderStatus) {
  const store = await readStore();
  const order = store.orders.find((item) => item.id === id);
  if (!order) throw new Error("Order not found.");
  order.status = status;
  await writeStore(store);
}

export async function confirmPurchase(id: string) {
  const store = await readStore();
  const order = store.orders.find((item) => item.id === id);
  if (!order) throw new Error("Order not found.");
  order.confirmed = true;
  await writeStore(store);
}

export async function updateSettings(settings: Settings) {
  const store = await readStore();
  store.settings = {
    loyaltyMinOrders: Math.max(1, Math.floor(settings.loyaltyMinOrders) || 1),
    loyaltyMinSpend: Math.max(0, Math.floor(settings.loyaltyMinSpend) || 0),
  };
  await writeStore(store);
}
