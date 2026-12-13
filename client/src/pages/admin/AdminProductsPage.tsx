import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Plus, Search } from "lucide-react";
import { DataTable, type DataColumn } from "@/components/admin/DataTable";
import { FormField } from "@/components/shared/FormField";
import { ConfirmDialog, Modal } from "@/components/shared/Modal";
import { ErrorState, LoadingState } from "@/components/shared/StateViews";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/types/api";

interface ProductRow {
  _id: string;
  name: string;
  slug: string;
  SKU: string;
  brand: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  description: string;
  images: Array<{ url: string }>;
  isActive: boolean;
}

const productSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2),
  SKU: z.string().trim().min(2),
  brand: z.string().trim().min(2),
  category: z.string().trim().min(2),
  price: z.coerce.number().min(0),
  discountPrice: z.coerce.number().min(0).optional(),
  stock: z.coerce.number().int().min(0),
  description: z.string().trim().min(3),
  isActive: z.boolean(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  const loadProducts = () => {
    setLoading(true);
    const qs = search.trim() ? `&search=${encodeURIComponent(search.trim())}` : "";
    apiClient
      .get<ApiResponse<ProductRow[]>>(`/products?includeInactive=true${qs}`)
      .then((res) => setProducts(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load products"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setImageFile(null);
    reset({
      name: "",
      slug: "",
      SKU: "",
      brand: "Throwback Nutrition",
      category: "Protein",
      price: 0,
      discountPrice: 0,
      stock: 0,
      description: "",
      isActive: true,
    });
    setModalOpen(true);
  };

  const openEdit = (p: ProductRow) => {
    setEditing(p);
    setImageFile(null);
    reset({
      name: p.name,
      slug: p.slug,
      SKU: p.SKU,
      brand: p.brand,
      category: p.category,
      price: p.price,
      discountPrice: p.discountPrice ?? 0,
      stock: p.stock,
      description: p.description,
      isActive: p.isActive,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ProductFormValues) => {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    if (imageFile) fd.append("image", imageFile);

    if (editing) {
      await apiClient.patch(`/products/${editing._id}`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    } else {
      await apiClient.post("/products", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
    }
    setModalOpen(false);
    loadProducts();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await apiClient.delete(`/products/${deleteTarget._id}`);
    setDeleteTarget(null);
    loadProducts();
  };

  const columns: DataColumn<ProductRow>[] = [
    {
      key: "product",
      header: "Product",
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.images[0]?.url && (
            <img src={row.images[0].url} alt={row.name} className="h-10 w-10 rounded object-cover" />
          )}
          <div>
            <p className="font-heading font-semibold text-white">{row.name}</p>
            <p className="text-xs text-[#A1A1AA]">{row.category} · {row.SKU}</p>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (row) => (
        <span className="font-heading font-bold text-[#B6FF00]">
          ₹{(row.discountPrice && row.discountPrice > 0 ? row.discountPrice : row.price).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      render: (row) =>
        row.stock === 0 ? <Badge variant="error">Out of Stock</Badge> : <Badge variant="success">{row.stock}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (row) => (
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => openEdit(row)}>Edit</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => setDeleteTarget(row)}>Delete</Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold text-white">Products &amp; Inventory</h1>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>
      {error && <ErrorState description={error} />}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadProducts();
        }}
        className="flex max-w-md gap-2"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="pl-10" />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <LoadingState label="Loading products..." />
      ) : (
        <DataTable
          data={products}
          columns={columns}
          keyExtractor={(r) => r._id}
          emptyTitle="No products available"
          emptyDescription="Add your first supplement product to populate the store."
          mobileCardRender={(row) => (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-bold text-white">{row.name}</span>
                <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />
              </div>
              <p className="text-xs text-[#A1A1AA]">{row.SKU} · Stock: {row.stock}</p>
            </div>
          )}
        />
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Product" : "Add Product"}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="p-img">Product Image (Cloudinary)</Label>
            <Input id="p-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="p-name" label="Name" requiredMark error={errors.name?.message} {...register("name")} />
            <FormField id="p-slug" label="Slug" requiredMark error={errors.slug?.message} {...register("slug")} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField id="p-sku" label="SKU" requiredMark error={errors.SKU?.message} {...register("SKU")} />
            <FormField id="p-brand" label="Brand" requiredMark error={errors.brand?.message} {...register("brand")} />
            <FormField id="p-cat" label="Category" requiredMark error={errors.category?.message} {...register("category")} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <FormField id="p-price" label="Price" type="number" requiredMark error={errors.price?.message} {...register("price")} />
            <FormField id="p-disc" label="Discount Price" type="number" {...register("discountPrice")} />
            <FormField id="p-stock" label="Stock" type="number" requiredMark error={errors.stock?.message} {...register("stock")} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-desc">Description</Label>
            <Textarea id="p-desc" {...register("description")} />
          </div>
          <label className="flex items-center gap-2 text-sm text-white">
            <input type="checkbox" className="h-4 w-4 accent-[#B6FF00]" {...register("isActive")} />
            Active in Store
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Product</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Delete Product?"
        description={`Delete ${deleteTarget?.name ?? ""} from MongoDB.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
      />
    </div>
  );
}
