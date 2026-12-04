import { Head, router, useForm } from "@inertiajs/react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { dashboard } from "@/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    destroy as productsDestroy,
    store as productsStore,
    update as productsUpdate,
} from "@/routes/products";
import { Plus, X } from "lucide-react";

type Product = {
    id: number;
    name: string;
    category?: string | null;
    description?: string | null;
    image?: string | null;
    price: number | string;
    stock: number;
    tax_status?: string;
    tax_class?: string;
};

interface Props {
    products: {
        data: Product[];
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    filter?: {
        search?: string | null;
    };
    c_url: string;
    totalProducts: number;
}

export default function ProductIndex({ products, filter, c_url, totalProducts }: Props) {
    const [search, setSearch] = useState(filter?.search ?? "");
    const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const { data, setData, post, processing, errors, reset } = useForm<{
        _method?: string;
        name: string;
        category: string;
        description: string;
        image: File | null;
        price: string | number;
        stock: string | number;
        tax_status: string;
        tax_class: string;
    }>({
        name: "",
        category: "Sneakers",
        description: "",
        image: null,
        price: 0,
        stock: 0,
        tax_status: "Taxable",
        tax_class: "Standard",
    });

    const openCreateModal = () => {
        setEditingProduct(null);
        reset();
        setImagePreview(null);
        setIsModalOpen(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        setData({
            _method: "PUT",
            name: product.name,
            category: product.category ?? "Sneakers",
            description: product.description ?? "",
            image: null,
            price: product.price,
            stock: product.stock,
            tax_status: product.tax_status ?? "Taxable",
            tax_class: product.tax_class ?? "Standard",
        });
        setImagePreview(product.image ? `/storage/${product.image}` : null);
        setIsModalOpen(true);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData("image", file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();

        if (editingProduct) {
            post(productsUpdate({ product: editingProduct.id }).url, {
                forceFormData: true,
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        } else {
            post(productsStore().url, {
                forceFormData: true,
                onSuccess: () => {
                    setIsModalOpen(false);
                    reset();
                },
            });
        }
    };

    const handleDelete = () => {
        if (!deletingProduct) return;
        router.delete(productsDestroy({ product: deletingProduct.id }).url, {
            preserveScroll: true,
            onSuccess: () => setDeletingProduct(null),
        });
    };

    useEffect(() => {
        if (search === (filter?.search ?? "")) return;
        const timer = setTimeout(() => {
            router.get(
                c_url,
                { search },
                { preserveState: true, replace: true }
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search]);

    return (
        <>
            <Head title="Product Management" />
            <div className="p-4">
                <h1 className="mb-2 text-xl font-bold">Daftar Product Sepatu</h1>
                <p className="mb-4 text-sm text-muted-foreground">
                    Total Product: {totalProducts}
                </p>

                <div className="flex items-center justify-between gap-4">
                    <Input
                        className="mb-4 max-w-sm"
                        placeholder="Cari sepatu..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <Button onClick={openCreateModal}>
                        Tambah Product
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Gambar</TableHead>
                            <TableHead>Nama Product</TableHead>
                            <TableHead>Kategori</TableHead>
                            <TableHead>Harga</TableHead>
                            <TableHead>Stok</TableHead>
                            <TableHead>Tax</TableHead>
                            <TableHead className="text-center w-[180px]">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.data.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">
                                    Belum ada data product.
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.data.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>{product.id}</TableCell>
                                    <TableCell>
                                        {product.image ? (
                                            <img
                                                src={`/storage/${product.image}`}
                                                alt={product.name}
                                                className="h-10 w-10 rounded object-cover border"
                                            />
                                        ) : (
                                            <div className="h-10 w-10 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">
                                                No Img
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{product.category || "-"}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        Rp {Number(product.price).toLocaleString("id-ID")}
                                    </TableCell>
                                    <TableCell>
                                        <Badge>{product.stock} pcs</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-xs text-muted-foreground">
                                            {product.tax_status} ({product.tax_class})
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <Button size="sm" onClick={() => openEditModal(product)}>
                                                Edit
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => setDeletingProduct(product)}
                                            >
                                                Hapus
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>

                <div className="mt-4 flex items-center gap-3">
                    <Button
                        variant="outline"
                        disabled={!products.prev_page_url}
                        onClick={() => router.visit(products.prev_page_url!)}
                    >
                        Previous
                    </Button>
                    <span className="text-sm">
                        Halaman {products.current_page} dari {products.last_page}
                    </span>
                    <Button
                        variant="outline"
                        disabled={!products.next_page_url}
                        onClick={() => router.visit(products.next_page_url!)}
                    >
                        Next
                    </Button>
                </div>
            </div>

            {/* MODAL ADD / EDIT PRODUCT RINGKAS (KHUSUS BARANG / SEPATU) */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[650px] p-5 bg-white rounded-xl shadow-xl border border-gray-200 gap-0">
                    <DialogHeader className="pb-3 border-b border-gray-100">
                        <DialogTitle className="text-base font-semibold text-gray-800">
                            {editingProduct ? "Edit Product" : "Add Product"}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                        {/* BAGIAN ATAS: INFORMASI PRODUK & GAMBAR */}
                        <div className="grid grid-cols-12 gap-4 items-start">
                            {/* Kolom Kiri (4 col): Nama, Kategori, Harga, Stok */}
                            <div className="col-span-5 space-y-2.5">
                                <div>
                                    <label className="text-xs font-medium text-gray-600 block mb-1">
                                        Nama Sepatu
                                    </label>
                                    <Input
                                        value={data.name}
                                        onChange={(e) => setData("name", e.target.value)}
                                        placeholder="Contoh: Nike Air Max"
                                        className="h-8 text-xs"
                                    />
                                    {errors.name && (
                                        <p className="text-[11px] text-destructive mt-0.5">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="text-xs font-medium text-gray-600 block mb-1">
                                        Kategori Sepatu
                                    </label>
                                    <Select
                                        value={data.category}
                                        onValueChange={(val) => setData("category", val)}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Pilih Kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Sneakers">Sneakers</SelectItem>
                                            <SelectItem value="Running">Running</SelectItem>
                                            <SelectItem value="Formal">Formal</SelectItem>
                                            <SelectItem value="Casual">Casual</SelectItem>
                                            <SelectItem value="High Heel">High Heel</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 block mb-1">
                                            Harga (Rp)
                                        </label>
                                        <Input
                                            type="number"
                                            value={data.price}
                                            onChange={(e) => setData("price", e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                        {errors.price && (
                                            <p className="text-[11px] text-destructive mt-0.5">{errors.price}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-gray-600 block mb-1">
                                            Stok
                                        </label>
                                        <Input
                                            type="number"
                                            value={data.stock}
                                            onChange={(e) => setData("stock", e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                        {errors.stock && (
                                            <p className="text-[11px] text-destructive mt-0.5">{errors.stock}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Kolom Tengah (4 col): Deskripsi */}
                            <div className="col-span-4 flex flex-col">
                                <label className="text-xs font-medium text-gray-600 block mb-1">
                                    Deskripsi
                                </label>
                                <Textarea
                                    value={data.description}
                                    onChange={(e) => setData("description", e.target.value)}
                                    placeholder="Deskripsi detail bahan, ukuran, atau kondisi sepatu..."
                                    className="h-[148px] min-h-[148px] text-xs p-2.5 resize-none"
                                />
                            </div>

                            {/* Kolom Kanan (3 col): Feature Image */}
                            <div className="col-span-3">
                                <label className="text-xs font-medium text-gray-600 block mb-1">
                                    Foto Produk
                                </label>
                                <div className="border border-gray-200 rounded-md overflow-hidden bg-gray-50 h-[115px] flex items-center justify-center relative">
                                    {imagePreview ? (
                                        <>
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImagePreview(null);
                                                    setData("image", null);
                                                }}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 hover:bg-black"
                                                title="Hapus Gambar"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </>
                                    ) : (
                                        <span className="text-[11px] text-gray-400">No Image</span>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="mt-2 w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-sm"
                                    title="Upload Foto Sepatu"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* BAGIAN BAWAH: PENGATURAN TAX */}
                        <div className="border border-gray-200 rounded-lg p-3 bg-gray-50/40 space-y-2.5">
                            <div className="text-xs font-semibold text-gray-700 border-b border-gray-200 pb-1.5">
                                Tax Settings
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs text-gray-600 block mb-1">Tax Status</label>
                                    <Select
                                        value={data.tax_status}
                                        onValueChange={(val) => setData("tax_status", val)}
                                    >
                                        <SelectTrigger className="h-8 text-xs bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Taxable">Taxable</SelectItem>
                                            <SelectItem value="None">None</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-600 block mb-1">Tax Class</label>
                                    <Select
                                        value={data.tax_class}
                                        onValueChange={(val) => setData("tax_class", val)}
                                    >
                                        <SelectTrigger className="h-8 text-xs bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Standard">Standard</SelectItem>
                                            <SelectItem value="Reduced">Reduced</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>

                        {/* FOOTER: CLOSE & SAVE */}
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                            <Button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="h-8 bg-gray-500 hover:bg-gray-600 text-white text-xs px-4 rounded-md"
                            >
                                Close
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-8 bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 rounded-md"
                            >
                                {processing ? "Saving..." : "Save"}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* KONFIRMASI HAPUS */}
            <AlertDialog
                open={!!deletingProduct}
                onOpenChange={(open) => !open && setDeletingProduct(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Konfirmasi Hapus Product</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus product{" "}
                            <strong>{deletingProduct?.name}</strong>?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Ya, Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

ProductIndex.layout = {
    breadcrumbs: [
        {
            title: "Product Management",
            href: dashboard(),
        },
    ],
};