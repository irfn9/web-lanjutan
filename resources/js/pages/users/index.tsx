import { Head, router } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { dashboard } from "@/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@inertiajs/react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import {
    create as usersCreate,
    destroy as usersDestroy,
    edit as usersEdit,
    index as usersIndex,
} from "@/routes/users";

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

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
    e_url?: string;
    d_url?: string;
};

interface Props {
    users: {
        data: User[];
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    filter?: {
        search?: string | null;
    };
    c_url: string;
    totalUsers: number;
}

export default function UserIndex({ users, filter, c_url, totalUsers }: Props) {
    const [search, setSearch] = useState(filter?.search ?? "");
    const [deletingUser, setDeletingUser] = useState<User | null>(null);
    const handleDelete = () => {
        if (!deletingUser) return;

        router.delete(usersDestroy({ user: deletingUser.id }).url, {
            preserveScroll: true,
            onSuccess: () => setDeletingUser(null),
        });
    };


    useEffect(() => {
        if (search === (filter?.search ?? "")) return;

        const timer = setTimeout(() => {
            router.get(
                c_url,
                { search },
                { preserveState: true, replace: true },
            );
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    return (
        <>
            <Head title="Users Management" />
            <div className="p-4">
                <h1 className="mb-2 text-xl font-bold">Daftar User</h1>
                <p className="mb-4 text-sm text-muted-foreground">
                    Total User: {totalUsers}
                </p>
                <div className="flex items-center justify-between gap-4">
                    <Input
                        className="mb-4 max-w-sm"
                        placeholder="Cari user..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <Link href="/users/create">
                        <Button>
                            Tambah User
                        </Button>
                    </Link>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Nama</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead className="text-right justify-between " >
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.data.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>{user.id}</TableCell>
                                <TableCell>{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <Badge>{user.role}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={usersEdit({ user: user.id, }).url}>
                                            <Button>
                                                Edit
                                            </Button>
                                        </Link>

                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() =>
                                                setDeletingUser(user)
                                            }
                                        >
                                            Hapus
                                        </Button>

                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                <div className="mt-4 flex items-center gap-3">
                    <Button
                        variant="outline"
                        disabled={!users.prev_page_url}
                        onClick={() => router.visit(users.prev_page_url!)}
                    >
                        Previous
                    </Button>
                    <span className="text-sm">
                        Halaman {users.current_page} dari {users.last_page}
                    </span>
                    <Button
                        variant="outline"
                        disabled={!users.next_page_url}
                        onClick={() => router.visit(users.next_page_url!)}
                    >
                        Next
                    </Button>
                </div>
            </div >
            <AlertDialog
                open={!!deletingUser}
                onOpenChange={(open) => !open && setDeletingUser(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Konfirmasi Hapus User
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus user{" "}
                            <strong>{deletingUser?.name}</strong>? Tindakan ini
                            tidak dapat dibatalkan.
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

UserIndex.layout = {
    breadcrumbs: [
        {
            title: "User Management",
            href: dashboard(),
        },
    ],
};