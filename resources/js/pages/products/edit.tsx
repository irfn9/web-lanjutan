import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { index as productsIndex, update as productsUpdate } from "@/routes/products";
import { Head, Link, useForm } from "@inertiajs/react";
import { FormEvent } from "react";

type Product = {
    id: number;
    name: string;
    description?: string | null;
    price: number | string;
    stock: number | string;
};

interface Props {
    product: Product;
}

export default function Edit({ product }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: product.name,
        description: product.description || "",
        price: product.price,
        stock: product.stock,
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        put(productsUpdate({ product: product.id }).url);
    };

    return (
        <>
            <Head title={`Edit Product - ${product.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="max-w-2xl">
                    <Card className="border border-gray-200 shadow-sm rounded-2xl">
                        <CardHeader className="pt-6 px-6">
                            <CardTitle className="text-xl font-bold">
                                Edit Product
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="px-6 pb-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="name"
                                        className="text-sm font-medium"
                                    >
                                        Nama
                                    </label>
                                    <Input
                                        id="name"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        placeholder="Masukkan nama"
                                    />
                                    {errors.name && (
                                        <p className="text-sm text-destructive">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="description"
                                        className="text-sm font-medium"
                                    >
                                        Deskripsi
                                    </label>
                                    <Textarea
                                        id="description"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData("description", e.target.value)
                                        }
                                        placeholder="Masukkan deskripsi"
                                    />
                                    {errors.description && (
                                        <p className="text-sm text-destructive">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="price"
                                        className="text-sm font-medium"
                                    >
                                        Harga
                                    </label>
                                    <Input
                                        id="price"
                                        type="number"
                                        value={data.price}
                                        onChange={(e) =>
                                            setData("price", e.target.value)
                                        }
                                        placeholder="Masukkan harga"
                                    />
                                    {errors.price && (
                                        <p className="text-sm text-destructive">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label
                                        htmlFor="stock"
                                        className="text-sm font-medium"
                                    >
                                        Stok
                                    </label>
                                    <Input
                                        id="stock"
                                        type="number"
                                        value={data.stock}
                                        onChange={(e) =>
                                            setData("stock", e.target.value)
                                        }
                                        placeholder="Masukkan stok"
                                    />
                                    {errors.stock && (
                                        <p className="text-sm text-destructive">
                                            {errors.stock}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3 pt-4">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-black hover:bg-gray-800 text-white rounded-lg px-5"
                                    >
                                        {processing
                                            ? "Menyimpan..."
                                            : "Simpan"}
                                    </Button>
                                    <Link href={productsIndex().url}>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="rounded-lg px-5"
                                        >
                                            Batal
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        {
            title: "Product Management",
            href: productsIndex().url,
        },
        {
            title: "Edit Product",
            href: "#",
        },
    ],
};