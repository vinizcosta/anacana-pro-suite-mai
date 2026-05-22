import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  color: string;
  size: string;
  stock: number;
  costPrice: number;
  salePrice: number;
  image?: string;
  description?: string;
  createdAt: string;
  lowStockAlert: number;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  cpf: string;
  address: string;
  city: string;
  notes?: string;
  debt: number;
  createdAt: string;
};

export type Supplier = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  notes?: string;
  createdAt: string;
};

export type SupplierPurchase = {
  id: string;
  supplierId: string;
  description: string;
  amount: number;
  paymentMethod: string;
  date: string;
  notes?: string;
};

export type SaleItem = { productId: string; name: string; qty: number; price: number };

export type Sale = {
  id: string;
  customerId?: string;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "pix" | "dinheiro" | "cartao" | "parcelado";
  installments?: number;
  notes?: string;
  date: string;
};

export type StockMovement = {
  id: string;
  productId: string;
  productName: string;
  type: "entrada" | "saida";
  qty: number;
  reason: string;
  user: string;
  date: string;
};

export type FinanceEntry = {
  id: string;
  type: "entrada" | "saida";
  category: string;
  description: string;
  amount: number;
  date: string;
  status: "pago" | "pendente";
};

export type LogEntry = {
  id: string;
  action: string;
  user: string;
  date: string;
  details?: string;
};

export type StoreSettings = {
  storeName: string;
  monthlyGoal: number;
  logo?: string;
};

type State = {
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  supplierPurchases: SupplierPurchase[];
  sales: Sale[];
  stockMovements: StockMovement[];
  finance: FinanceEntry[];
  logs: LogEntry[];
  categories: string[];
  settings: StoreSettings;

  addCategory: (name: string) => void;
  deleteCategory: (name: string) => void;

  addProduct: (p: Omit<Product, "id" | "sku" | "createdAt">) => Product;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addCustomer: (c: Omit<Customer, "id" | "createdAt" | "debt">) => Customer;
  updateCustomer: (id: string, c: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  addSupplier: (s: Omit<Supplier, "id" | "createdAt">) => Supplier;
  updateSupplier: (id: string, s: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  addSupplierPurchase: (p: Omit<SupplierPurchase, "id">) => void;

  registerSale: (s: Omit<Sale, "id" | "date">) => Sale;

  addStockMovement: (m: Omit<StockMovement, "id" | "date">) => void;

  addFinance: (f: Omit<FinanceEntry, "id">) => void;
  updateFinance: (id: string, f: Partial<FinanceEntry>) => void;
  deleteFinance: (id: string) => void;

  log: (action: string, user: string, details?: string) => void;
  updateSettings: (s: Partial<StoreSettings>) => void;
  resetAll: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      products: [],
      customers: [],
      suppliers: [],
      supplierPurchases: [],
      sales: [],
      stockMovements: [],
      finance: [],
      logs: [],
      categories: ["Camisetas", "Calças", "Vestidos", "Acessórios"],
      settings: { storeName: "Anacanesso Store", monthlyGoal: 10000 },

      addCategory: (name) => {
        const n = name.trim();
        if (!n) return;
        set((s) => (s.categories.includes(n) ? s : { categories: [...s.categories, n] }));
        get().log("Categoria criada", "admin", n);
      },
      deleteCategory: (name) => {
        set((s) => ({ categories: s.categories.filter((c) => c !== name) }));
        get().log("Categoria removida", "admin", name);
      },

      addProduct: (p) => {
        const product: Product = {
          ...p,
          id: uid(),
          sku: "ANA-" + Date.now().toString(36).toUpperCase(),
          createdAt: now(),
        };
        set((s) => ({ products: [product, ...s.products] }));
        get().log("Produto cadastrado", "admin", product.name);
        return product;
      },
      updateProduct: (id, p) => {
        set((s) => ({ products: s.products.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
        get().log("Produto editado", "admin", id);
      },
      deleteProduct: (id) => {
        set((s) => ({ products: s.products.filter((x) => x.id !== id) }));
        get().log("Produto excluído", "admin", id);
      },

      addCustomer: (c) => {
        const customer: Customer = { ...c, id: uid(), debt: 0, createdAt: now() };
        set((s) => ({ customers: [customer, ...s.customers] }));
        get().log("Cliente cadastrado", "admin", customer.name);
        return customer;
      },
      updateCustomer: (id, c) => set((s) => ({ customers: s.customers.map((x) => (x.id === id ? { ...x, ...c } : x)) })),
      deleteCustomer: (id) => set((s) => ({ customers: s.customers.filter((x) => x.id !== id) })),

      addSupplier: (sp) => {
        const supplier: Supplier = { ...sp, id: uid(), createdAt: now() };
        set((s) => ({ suppliers: [supplier, ...s.suppliers] }));
        get().log("Fornecedor cadastrado", "admin", supplier.name);
        return supplier;
      },
      updateSupplier: (id, sp) => set((s) => ({ suppliers: s.suppliers.map((x) => (x.id === id ? { ...x, ...sp } : x)) })),
      deleteSupplier: (id) => set((s) => ({ suppliers: s.suppliers.filter((x) => x.id !== id) })),
      addSupplierPurchase: (p) => {
        const purchase: SupplierPurchase = { ...p, id: uid() };
        set((s) => ({ supplierPurchases: [purchase, ...s.supplierPurchases] }));
        get().addFinance({
          type: "saida",
          category: "Fornecedor",
          description: purchase.description,
          amount: purchase.amount,
          date: purchase.date,
          status: "pago",
        });
      },

      registerSale: (sale) => {
        const newSale: Sale = { ...sale, id: uid(), date: now() };
        set((s) => ({ sales: [newSale, ...s.sales] }));
        // decrement stock + movements
        sale.items.forEach((item) => {
          const p = get().products.find((x) => x.id === item.productId);
          if (p) {
            get().updateProduct(p.id, { stock: p.stock - item.qty });
            get().addStockMovement({
              productId: p.id,
              productName: p.name,
              type: "saida",
              qty: item.qty,
              reason: "Venda #" + newSale.id,
              user: "admin",
            });
          }
        });
        // finance entry
        get().addFinance({
          type: "entrada",
          category: "Venda",
          description: `Venda para ${sale.customerName}`,
          amount: newSale.total,
          date: newSale.date,
          status: "pago",
        });
        get().log("Venda realizada", "admin", `R$ ${newSale.total.toFixed(2)}`);
        return newSale;
      },

      addStockMovement: (m) => {
        const mov: StockMovement = { ...m, id: uid(), date: now() };
        set((s) => ({ stockMovements: [mov, ...s.stockMovements] }));
      },

      addFinance: (f) => {
        const entry: FinanceEntry = { ...f, id: uid() };
        set((s) => ({ finance: [entry, ...s.finance] }));
        get().log(`Lançamento ${f.type}`, "admin", `R$ ${f.amount.toFixed(2)}`);
      },
      updateFinance: (id, f) => set((s) => ({ finance: s.finance.map((x) => (x.id === id ? { ...x, ...f } : x)) })),
      deleteFinance: (id) => set((s) => ({ finance: s.finance.filter((x) => x.id !== id) })),

      log: (action, user, details) =>
        set((s) => ({
          logs: [{ id: uid(), action, user, details, date: now() }, ...s.logs].slice(0, 500),
        })),

      updateSettings: (s) => set((st) => ({ settings: { ...st.settings, ...s } })),
      resetAll: () =>
        set({
          products: [], customers: [], suppliers: [], supplierPurchases: [],
          sales: [], stockMovements: [], finance: [], logs: [],
        }),
    }),
    { name: "anacanesso-store" }
  )
);

export const formatBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
