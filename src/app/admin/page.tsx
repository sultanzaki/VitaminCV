
"use client";

import { useState, useEffect, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { DollarSign, List, Ticket, CheckCircle, XCircle, Trash2, Edit, UserCheck, BarChart2, Loader2, Megaphone, ShoppingCart } from 'lucide-react';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { Textarea } from '@/components/ui/textarea';

interface AdminStats {
    totalTransactions: number;
    totalRevenue: number;
    totalVouchersUsed: number;
    totalServicesUsed: number;
}

interface Voucher {
    code: string;
    quota: number;
    usage_count: number;
    created_at: string;
}

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [authError, setAuthError] = useState('');
    const [pageIsLoading, setPageIsLoading] = useState(true);

    const [stats, setStats] = useState<AdminStats | null>(null);
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    const [dataError, setDataError] = useState('');
    
    // State for creating vouchers
    const [newVoucherCode, setNewVoucherCode] = useState('');
    const [newVoucherQuota, setNewVoucherQuota] = useState(1);
    const [voucherMessage, setVoucherMessage] = useState('');

    // State for deleting vouchers
    const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // State for editing vouchers
    const [voucherToEdit, setVoucherToEdit] = useState<Voucher | null>(null);
    const [editingQuota, setEditingQuota] = useState(1);
    const [isEditing, setIsEditing] = useState(false);
    
    // State for announcement
    const [announcement, setAnnouncement] = useState('');
    const [announcementMessage, setAnnouncementMessage] = useState('');
    const [isUpdatingAnnouncement, setIsUpdatingAnnouncement] = useState(false);
    
    // State for Shopee link
    const [shopeeLink, setShopeeLink] = useState('');
    const [shopeeLinkMessage, setShopeeLinkMessage] = useState('');
    const [isUpdatingShopeeLink, setIsUpdatingShopeeLink] = useState(false);


    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        setAuthError('');
        setPageIsLoading(true);

        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });

            if (response.ok) {
                setIsAuthenticated(true);
            } else {
                setAuthError('Password salah. Silakan coba lagi.');
            }
        } catch (err) {
            setAuthError('Terjadi kesalahan saat mencoba login.');
        } finally {
            setPageIsLoading(false);
        }
    };
    
    useEffect(() => {
        if (isAuthenticated) {
            const fetchAdminData = async () => {
                setPageIsLoading(true);
                setDataError('');
                try {
                    const [statsResponse, vouchersResponse, announcementResponse, shopeeResponse] = await Promise.all([
                        fetch('/api/admin/stats'),
                        fetch('/api/admin/vouchers'),
                        fetch('/api/announcement'),
                        fetch('/api/shopee-link')
                    ]);

                    if (!statsResponse.ok || !vouchersResponse.ok || !announcementResponse.ok || !shopeeResponse.ok) {
                         throw new Error(`Gagal memuat data admin.`);
                    }

                    const statsData = await statsResponse.json();
                    setStats(statsData);

                    const vouchersData = await vouchersResponse.json();
                    setVouchers(vouchersData);
                    
                    const announcementData = await announcementResponse.json();
                    setAnnouncement(announcementData.announcement || '');
                    
                    const shopeeData = await shopeeResponse.json();
                    setShopeeLink(shopeeData.shopeeLink || '');

                } catch (err) {
                    if (err instanceof Error) {
                        setDataError(err.message);
                    } else {
                        setDataError('Terjadi kesalahan saat memuat data admin.');
                    }
                } finally {
                    setPageIsLoading(false);
                }
            };
            fetchAdminData();
        } else {
            setPageIsLoading(false);
        }
    }, [isAuthenticated]);

    const handleCreateVoucher = async (e: FormEvent) => {
        e.preventDefault();
        setVoucherMessage('');
        if (!newVoucherCode.trim()) {
            setVoucherMessage('Kode voucher tidak boleh kosong.');
            return;
        }

        try {
            const response = await fetch('/api/admin/vouchers/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: newVoucherCode.trim(), quota: newVoucherQuota }),
            });
            const data = await response.json();
            if (response.ok) {
                setVoucherMessage(`Voucher "${data.code}" berhasil dibuat!`);
                setNewVoucherCode('');
                setNewVoucherQuota(1);
                setVouchers(prev => [data, ...prev].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
            } else {
                setVoucherMessage(`Error: ${data.error}`);
            }
        } catch (err) {
            setVoucherMessage('Terjadi kesalahan saat membuat voucher.');
        }
    };

    const handleDeleteVoucher = async () => {
        if (!voucherToDelete) return;
        
        setIsDeleting(true);
        try {
            const response = await fetch('/api/admin/vouchers/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: voucherToDelete.code }),
            });

            if (response.ok) {
                setVouchers(prev => prev.filter(v => v.code !== voucherToDelete.code));
            } else {
                 const data = await response.json();
                 alert(`Error: ${data.error}`);
            }
        } catch (err) {
            alert('Gagal menghapus voucher.');
        } finally {
            setIsDeleting(false);
            setVoucherToDelete(null);
        }
    };
    
    const handleEditVoucher = async () => {
        if (!voucherToEdit) return;

        setIsEditing(true);
        try {
            const response = await fetch('/api/admin/vouchers/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: voucherToEdit.code, quota: editingQuota }),
            });
            const updatedVoucher = await response.json();
            if (response.ok) {
                setVouchers(prev => prev.map(v => v.code === updatedVoucher.code ? updatedVoucher : v));
                setVoucherToEdit(null);
            } else {
                 alert(`Error: ${updatedVoucher.error}`);
            }
        } catch (err) {
            alert('Gagal mengupdate voucher.');
        } finally {
            setIsEditing(false);
        }
    };
    
    const handleUpdateAnnouncement = async () => {
        setIsUpdatingAnnouncement(true);
        setAnnouncementMessage('');
        try {
            const response = await fetch('/api/admin/announcement/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ announcement }),
            });
            if (response.ok) {
                setAnnouncementMessage('Pengumuman berhasil diperbarui!');
            } else {
                const data = await response.json();
                setAnnouncementMessage(`Error: ${data.error || 'Gagal memperbarui'}`);
            }
        } catch (err) {
            setAnnouncementMessage('Terjadi kesalahan.');
        } finally {
            setIsUpdatingAnnouncement(false);
        }
    };
    
    const handleUpdateShopeeLink = async () => {
        setIsUpdatingShopeeLink(true);
        setShopeeLinkMessage('');
        try {
            const response = await fetch('/api/admin/shopee-link/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ shopeeLink }),
            });
            if (response.ok) {
                setShopeeLinkMessage('Link Shopee berhasil diperbarui!');
            } else {
                const data = await response.json();
                setShopeeLinkMessage(`Error: ${data.error || 'Gagal memperbarui'}`);
            }
        } catch (err) {
            setShopeeLinkMessage('Terjadi kesalahan.');
        } finally {
            setIsUpdatingShopeeLink(false);
        }
    };

    const openEditModal = (voucher: Voucher) => {
        setVoucherToEdit(voucher);
        setEditingQuota(voucher.quota);
    }


    if (!isAuthenticated) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
                <Card className="w-full max-w-sm shadow-retro border-2">
                    <CardHeader>
                        <CardTitle className="text-center text-2xl font-display">Admin Login</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password admin"
                                className="text-center"
                            />
                            <Button type="submit" className="w-full shadow-retro-sm" disabled={pageIsLoading}>
                                {pageIsLoading ? 'Memverifikasi...' : 'Masuk'}
                            </Button>
                            {authError && <p className="text-sm text-center text-destructive">{authError}</p>}
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <>
            <div className="flex min-h-screen flex-col bg-background font-sans">
                <Navbar />
                <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-28 md:pt-36">
                    <div className="w-full max-w-6xl space-y-12">
                        <div className="text-center">
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight font-display">Dashboard Admin</h1>
                            <p className="text-muted-foreground mt-2">Ringkasan aktivitas dan manajemen di CV Buddy.</p>
                        </div>

                        {pageIsLoading ? (
                            <div className="flex justify-center items-center p-16">
                                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            </div>
                        ) : dataError ? (
                           <p className="text-center text-destructive bg-destructive/10 p-4 rounded-lg">{dataError}</p>
                        ) : stats ? (
                            <>
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                                            <DollarSign className="text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">Rp{stats.totalRevenue.toLocaleString('id-ID')}</div>
                                            <p className="text-xs text-muted-foreground">{stats.totalTransactions} transaksi berhasil</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Layanan Digunakan</CardTitle>
                                            <BarChart2 className="text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{stats.totalServicesUsed}</div>
                                            <p className="text-xs text-muted-foreground">Transaksi + Voucher</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Voucher Digunakan</CardTitle>
                                            <UserCheck className="text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{stats.totalVouchersUsed}</div>
                                            <p className="text-xs text-muted-foreground">Total dari semua voucher</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Voucher Dibuat</CardTitle>
                                            <Ticket className="text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{vouchers.length}</div>
                                            <p className="text-xs text-muted-foreground">&nbsp;</p>
                                        </CardContent>
                                    </Card>
                                </div>
                                
                                 <div className="grid gap-8 lg:grid-cols-2">
                                    <Card className="shadow-retro border-2">
                                        <CardHeader>
                                            <CardTitle>Pengumuman</CardTitle>
                                            <CardDescription>Buat pengumuman yang akan tampil di bagian atas website. Kosongkan untuk menghilangkannya.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <Textarea 
                                                value={announcement}
                                                onChange={(e) => setAnnouncement(e.target.value)}
                                                placeholder="Contoh: Diskon 50% untuk semua analisis CV hingga akhir bulan!"
                                            />
                                            <Button onClick={handleUpdateAnnouncement} disabled={isUpdatingAnnouncement} className="shadow-retro-sm">
                                                {isUpdatingAnnouncement ? 'Memperbarui...' : 'Simpan Pengumuman'}
                                            </Button>
                                            {announcementMessage && <p className="text-sm text-muted-foreground">{announcementMessage}</p>}
                                        </CardContent>
                                    </Card>
                                     <Card className="shadow-retro border-2">
                                        <CardHeader>
                                            <CardTitle>Link Pembelian Voucher</CardTitle>
                                            <CardDescription>Masukkan link Shopee (atau platform lain) untuk membeli voucher. Kosongkan untuk menyembunyikan tombol.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <Input 
                                                value={shopeeLink}
                                                onChange={(e) => setShopeeLink(e.target.value)}
                                                placeholder="https://shopee.co.id/link-produk-anda"
                                            />
                                            <Button onClick={handleUpdateShopeeLink} disabled={isUpdatingShopeeLink} className="shadow-retro-sm">
                                                {isUpdatingShopeeLink ? 'Memperbarui...' : 'Simpan Link'}
                                            </Button>
                                            {shopeeLinkMessage && <p className="text-sm text-muted-foreground">{shopeeLinkMessage}</p>}
                                        </CardContent>
                                    </Card>
                                </div>

                                <div className="grid gap-8 lg:grid-cols-2">
                                    <Card className="shadow-retro border-2">
                                        <CardHeader>
                                            <CardTitle>Buat Voucher Baru</CardTitle>
                                            <CardDescription>Buat kode voucher baru dengan kuota pemakaian.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <form onSubmit={handleCreateVoucher} className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="voucher-code">Kode Voucher</Label>
                                                    <Input
                                                        id="voucher-code"
                                                        type="text"
                                                        value={newVoucherCode}
                                                        onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
                                                        placeholder="e.g., GRATISCV2024"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <Label htmlFor="voucher-quota">Kuota</Label>
                                                    <Input
                                                        id="voucher-quota"
                                                        type="number"
                                                        value={newVoucherQuota}
                                                        onChange={(e) => setNewVoucherQuota(Number(e.target.value))}
                                                        min="1"
                                                    />
                                                </div>
                                                <Button type="submit" className="w-full shadow-retro-sm">
                                                    Buat Voucher
                                                </Button>
                                                {voucherMessage && <p className="text-sm text-center text-muted-foreground">{voucherMessage}</p>}
                                            </form>
                                        </CardContent>
                                    </Card>

                                    <Card className="shadow-retro border-2">
                                        <CardHeader>
                                            <CardTitle>Daftar Voucher</CardTitle>
                                            <CardDescription>Voucher yang telah dibuat dan statusnya.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="max-h-96 overflow-y-auto">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow>
                                                            <TableHead>Kode</TableHead>
                                                            <TableHead>Penggunaan</TableHead>
                                                            <TableHead className="text-right">Aksi</TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {vouchers.map((v) => (
                                                            <TableRow key={v.code}>
                                                                <TableCell className="font-medium">{v.code}</TableCell>
                                                                <TableCell>
                                                                    <div className="flex items-center gap-2">
                                                                    {v.usage_count >= v.quota 
                                                                        ? <><XCircle className="h-4 w-4 text-destructive" /> Habis</>
                                                                        : <><CheckCircle className="h-4 w-4 text-green-600" /> Tersedia</>
                                                                    }
                                                                    ({v.usage_count}/{v.quota})
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    <Button variant="ghost" size="icon" onClick={() => openEditModal(v)}>
                                                                        <Edit className="h-4 w-4 text-muted-foreground" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" onClick={() => setVoucherToDelete(v)}>
                                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                                    </Button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </>
                        ) : (
                            <p className="text-center">Statistik tidak tersedia.</p>
                        )}
                    </div>
                </main>
                <Footer />
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!voucherToDelete} onOpenChange={(isOpen) => !isOpen && setVoucherToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tindakan ini tidak dapat dibatalkan. Ini akan menghapus voucher secara permanen
                            <span className="font-bold"> {voucherToDelete?.code}</span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setVoucherToDelete(null)}>Batal</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteVoucher} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Edit Voucher Dialog */}
            <Dialog open={!!voucherToEdit} onOpenChange={(isOpen) => !isOpen && setVoucherToEdit(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Kuota Voucher</DialogTitle>
                        <DialogDescription>
                            Ubah kuota untuk voucher <span className="font-bold">{voucherToEdit?.code}</span>. Kuota saat ini tidak boleh lebih rendah dari jumlah pemakaian.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-quota" className="text-right">
                            Kuota
                        </Label>
                        <Input
                            id="edit-quota"
                            type="number"
                            value={editingQuota}
                            onChange={(e) => setEditingQuota(Number(e.target.value))}
                            className="col-span-3"
                            min={voucherToEdit?.usage_count || 0}
                        />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setVoucherToEdit(null)}>Batal</Button>
                        <Button onClick={handleEditVoucher} disabled={isEditing}>
                            {isEditing ? 'Menyimpan...' : 'Simpan Perubahan'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

    
    