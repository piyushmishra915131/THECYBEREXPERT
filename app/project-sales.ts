import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export type ProjectSale = {
  projectKey: string;
  repository: string;
  title: string;
  description: string;
  imageUrl: string | null;
  pricePaise: number;
  demoUrl: string | null;
  repositoryPrivate: boolean;
  listed: boolean;
};

export type PublicProjectOffer = Pick<
  ProjectSale,
  "projectKey" | "title" | "description" | "imageUrl" | "pricePaise"
> & {
  publicRepository: string | null;
};

type PurchaseRecord = {
  id: string;
  project_key: string;
  buyer_email: string;
  github_username: string;
  amount_paise: number;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  status: "pending" | "paid";
  invite_status: "pending" | "sent" | "failed";
};

type PurchaseWithProject = PurchaseRecord & {
  repository: string;
  demo_url: string | null;
};

let database: NeonQueryFunction<false, false> | undefined;
let schemaReady: Promise<void> | undefined;

function getDatabase(): NeonQueryFunction<false, false> {
  const connectionString = process.env.NEON_DATABASE_URL;
  if (!connectionString) throw new Error("NEON_DATABASE_URL is not configured.");
  database ??= neon(connectionString);
  return database;
}

export async function ensureSalesSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = getDatabase();
      await sql`
        CREATE TABLE IF NOT EXISTS project_sales (
          project_key text PRIMARY KEY,
          repository text NOT NULL UNIQUE,
          title text NOT NULL,
          description text NOT NULL DEFAULT '',
          image_url text,
          price_paise integer NOT NULL CHECK (price_paise >= 0),
          demo_url text,
          repository_private boolean NOT NULL DEFAULT false,
          listed boolean NOT NULL DEFAULT true,
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS project_purchases (
          id text PRIMARY KEY,
          project_key text NOT NULL REFERENCES project_sales(project_key),
          repository text NOT NULL,
          demo_url text,
          buyer_email text NOT NULL,
          github_username text NOT NULL,
          amount_paise integer NOT NULL,
          razorpay_order_id text NOT NULL UNIQUE,
          razorpay_payment_id text UNIQUE,
          status text NOT NULL CHECK (status IN ('pending', 'paid')),
          invite_status text NOT NULL DEFAULT 'pending'
            CHECK (invite_status IN ('pending', 'sent', 'failed')),
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;
    })().catch((error: unknown) => {
      schemaReady = undefined;
      throw error;
    });
  }
  const ready = schemaReady;
  if (!ready) throw new Error("Project sales database schema could not be initialized.");
  await ready;
}

function mapProjectSale(row: Record<string, unknown>): ProjectSale {
  return {
    projectKey: String(row.project_key),
    repository: String(row.repository),
    title: String(row.title),
    description: String(row.description),
    imageUrl: typeof row.image_url === "string" ? row.image_url : null,
    pricePaise: Number(row.price_paise),
    demoUrl: typeof row.demo_url === "string" ? row.demo_url : null,
    repositoryPrivate: row.repository_private === true,
    listed: row.listed === true,
  };
}

export async function listProjectSales(includeUnlisted = false): Promise<ProjectSale[]> {
  await ensureSalesSchema();
  const sql = getDatabase();
  const rows = includeUnlisted
    ? await sql`SELECT * FROM project_sales ORDER BY updated_at DESC`
    : await sql`SELECT * FROM project_sales WHERE listed = true ORDER BY updated_at DESC`;
  return rows.map((row) => mapProjectSale(row));
}

export async function getProjectSale(projectKey: string): Promise<ProjectSale | null> {
  await ensureSalesSchema();
  const sql = getDatabase();
  const rows = await sql`SELECT * FROM project_sales WHERE project_key = ${projectKey} AND listed = true LIMIT 1`;
  return rows[0] ? mapProjectSale(rows[0]) : null;
}

export async function saveProjectSale(sale: ProjectSale) {
  await ensureSalesSchema();
  const sql = getDatabase();
  await sql`
    INSERT INTO project_sales
      (project_key, repository, title, description, image_url, price_paise, demo_url, repository_private, listed, updated_at)
    VALUES
      (${sale.projectKey}, ${sale.repository}, ${sale.title}, ${sale.description}, ${sale.imageUrl},
       ${sale.pricePaise}, ${sale.demoUrl}, ${sale.repositoryPrivate}, ${sale.listed}, now())
    ON CONFLICT (project_key) DO UPDATE SET
      repository = EXCLUDED.repository,
      title = EXCLUDED.title,
      description = EXCLUDED.description,
      image_url = EXCLUDED.image_url,
      price_paise = EXCLUDED.price_paise,
      demo_url = EXCLUDED.demo_url,
      repository_private = EXCLUDED.repository_private,
      listed = EXCLUDED.listed,
      updated_at = now()
  `;
}

export async function unlistProjectSale(projectKey: string) {
  await ensureSalesSchema();
  const sql = getDatabase();
  await sql`UPDATE project_sales SET listed = false, updated_at = now() WHERE project_key = ${projectKey}`;
}

export async function createPendingPurchase(
  id: string,
  projectKey: string,
  repository: string,
  demoUrl: string | null,
  buyerEmail: string,
  githubUsername: string,
  amountPaise: number,
  razorpayOrderId: string,
) {
  await ensureSalesSchema();
  const sql = getDatabase();
  await sql`
    INSERT INTO project_purchases
      (id, project_key, repository, demo_url, buyer_email, github_username, amount_paise, razorpay_order_id, status)
    VALUES
      (${id}, ${projectKey}, ${repository}, ${demoUrl}, ${buyerEmail}, ${githubUsername}, ${amountPaise}, ${razorpayOrderId}, 'pending')
  `;
}

export async function getPurchaseByOrderId(orderId: string): Promise<PurchaseRecord | null> {
  await ensureSalesSchema();
  const sql = getDatabase();
  const rows = await sql`
    SELECT id, project_key, buyer_email, github_username, amount_paise, razorpay_order_id,
      razorpay_payment_id, status, invite_status
    FROM project_purchases WHERE razorpay_order_id = ${orderId} LIMIT 1
  `;
  return rows[0] ? rows[0] as PurchaseRecord : null;
}

export async function markPurchasePaid(orderId: string, paymentId: string) {
  await ensureSalesSchema();
  const sql = getDatabase();
  await sql`
    UPDATE project_purchases SET status = 'paid', razorpay_payment_id = ${paymentId}
    WHERE razorpay_order_id = ${orderId} AND status = 'pending'
  `;
}

export async function setPurchaseInviteStatus(orderId: string, status: "sent" | "failed") {
  await ensureSalesSchema();
  const sql = getDatabase();
  await sql`UPDATE project_purchases SET invite_status = ${status} WHERE razorpay_order_id = ${orderId}`;
}

export async function getPurchaseWithProject(orderId: string) {
  await ensureSalesSchema();
  const sql = getDatabase();
  const rows = await sql`
    SELECT * FROM project_purchases WHERE razorpay_order_id = ${orderId} LIMIT 1
  `;
  return rows[0] as PurchaseWithProject | undefined;
}

export async function listPublicProjectOffers(): Promise<PublicProjectOffer[]> {
  const sales = await listProjectSales();
  return sales.map((sale) => ({
    projectKey: sale.projectKey,
    title: sale.title,
    description: sale.description,
    imageUrl: sale.imageUrl,
    pricePaise: sale.pricePaise,
    publicRepository: sale.repositoryPrivate ? null : sale.repository,
  }));
}
