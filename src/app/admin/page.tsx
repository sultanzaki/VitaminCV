
"use client";

import { useState, useEffect, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DollarSign, List, Ticket, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';

interface AdminStats {
    totalTransactions: number;
    totalRevenue: number;
    recentTransactions: {
        order_id: string;
        status: string;
        amount: number;
        created_at: string;
    }[];
}

interface Voucher {
    code: string;
    is_used: boolean;
    created_at: string;
}

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [vouchers, setVouchers] = useState<Voucher[]>([]);
    
    // State for creating vouchers
    const [newVoucherCode, setNewVoucherCode] = useState('');
    const [voucherMessage, setVoucherMessage] = useState('');

    // State for deleting vouchers
    const [voucherToDelete, setVoucherToDelete] = useState<Voucher | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);


    const handleLogin = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });

            if (response.ok) {
                setIsAuthenticated(true);
            } else {
                setError('Password salah. Silakan coba lagi.');
            }
        } catch (err) {
            setError('Terjadi kesalahan saat mencoba login.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchVouchers = async () => {
        try {
            const response = await fetch('/api/admin/vouchers');
            if (response.ok) {
                const data = await response.json();
                setVouchers(data);
            }
        } catch (err) {
            console.error('Gagal memuat data voucher.');
        }
    };
    
    useEffect(() => {
        if (isAuthenticated) {
            const fetchStats = async () => {
                setIsLoading(true);
                try {
                    const response = await fetch('/api/admin/stats');
                    if (response.ok) {
                        const data = await response.json();
                        setStats(data);
                    } else {
                        setError('Gagal memuat data admin.');
                    }
                } catch (err) {
                    setError('Terjadi kesalahan saat memuat data.');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchStats();
            fetchVouchers();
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
                body: JSON.stringify({ code: newVoucherCode.trim() }),
            });
            const data = await response.json();
            if (response.ok) {
                setVoucherMessage(`Voucher "${data.code}" berhasil dibuat!`);
                setNewVoucherCode('');
                setVouchers(prev => [data, ...prev]);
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
                            <Button type="submit" className="w-full shadow-retro-sm" disabled={isLoading}>
                                {isLoading ? 'Memverifikasi...' : 'Masuk'}
                            </Button>
                            {error && <p className="text-sm text-center text-destructive">{error}</p>}
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <>
            <div className="flex min-h-screen flex-col bg-background font-sans">
                <Navbar showLinks={false} />
                <main className="flex-1 flex flex-col items-center p-4 md:p-12 pt-40 md:pt-48">
                    <div className="w-full max-w-6xl space-y-12">
                        <div className="text-center">
                            <h1 className="text-5xl md:text-7xl font-bold tracking-tight font-display">Dashboard Admin</h1>
                            <p className="text-muted-foreground mt-2">Ringkasan aktivitas dan manajemen voucher di CV Buddy.</p>
                        </div>

                        {isLoading ? (
                            <p className="text-center">Memuat data statistik...</p>
                        ) : stats ? (
                            <>
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Pendapatan</CardTitle>
                                            <DollarSign className="h-5 w-5 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">Rp{stats.totalRevenue.toLocaleString('id-ID')}</div>
                                            <p className="text-xs text-muted-foreground">{stats.totalTransactions} transaksi berhasil</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Transaksi</CardTitle>
                                            <List className="h-5 w-5 text-muted-foreground" />
                                        </CardHeader>
                                        <CardContent>
                                            <div className="text-2xl font-bold">{stats.totalTransactions}</div>
                                            <p className="text-xs text-muted-foreground">Jumlah pembayaran yang berhasil</p>
                                        </CardContent>
                                    </Card>
                                    <Card className="shadow-retro border-2">
                                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                            <CardTitle className="text-sm font-medium">Total Voucher Dibuat</CardTitle>
                                            <Ticket className="h-5 w-5 text-muted-foreground" />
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
                                            <CardTitle>Buat Voucher Baru</CardTitle>
                                            <CardDescription>Buat kode voucher sekali pakai.</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <form onSubmit={handleCreateVoucher} className="space-y-4">
                                                <div>
                                                    <Label htmlFor="voucher-code">Kode Voucher</Label>
                                                    <Input
                                                        id="voucher-code"
                                                        type="text"
                                                        value={newVoucherCode}
                                                        onChange={(e) => setNewVoucherCode(e.target.value.toUpperCase())}
                                                        placeholder="e.g., GRATISCV2024"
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
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Kode</TableHead>
                                                        <TableHead>Status</TableHead>
                                                        <TableHead className="text-right">Aksi</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {vouchers.map((v) => (
                                                        <TableRow key={v.code}>
                                                            <TableCell className="font-medium">{v.code}</TableCell>
                                                            <TableCell>
                                                                <div className="flex items-center gap-2">
                                                                {v.is_used 
                                                                    ? <><XCircle className="h-4 w-4 text-destructive" /> Terpakai</>
                                                                    : <><CheckCircle className="h-4 w-4 text-green-600" /> Tersedia</>
                                                                }
                                                                </div>
                                                            </TableCell>
                                                             <TableCell className="text-right">
                                                                <Button variant="ghost" size="icon" onClick={() => setVoucherToDelete(v)}>
                                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                                </Button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </CardContent>
                                    </Card>
                                </div>

                                <Card className="shadow-retro border-2">
                                    <CardHeader>
                                        <CardTitle>Transaksi Terbaru</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Order ID</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Jumlah</TableHead>
                                                    <TableHead>Tanggal</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {stats.recentTransactions.map((tx) => (
                                                    <TableRow key={tx.order_id}>
                                                        <TableCell className="font-medium">{tx.order_id}</TableCell>
                                                        <TableCell>{tx.status}</TableCell>
                                                        <TableCell>Rp{tx.amount.toLocaleString('id-ID')}</TableCell>
                                                        <TableCell>{new Date(tx.created_at).toLocaleString('id-ID')}</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>

                            </>
                        ) : (
                            <p>No stats available.</p>
                        )}
                    </div>
                </main>
                <Footer />
            </div>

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
        </>
    );
}
