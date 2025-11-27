export interface IAdmin {
  id_admin: string;
  nama_admin: string;
  user_admin: string;
  pass_admin: string;
}

export interface IPeminjam {
  id_peminjam: string;
  nama_peminjam: string;
  tgl_daftar: string;
  user_peminjam: string;
  pass_peminjam: string;
  foto_peminjam: string | null;
  status_peminjam: boolean;
}

export interface IBuku {
  id_buku: string;
  judul_buku: string;
  tgl_terbit: string;
  nama_pengarang: string;
  nama_penerbit: string;
}

export interface IPeminjaman {
  kode_pinjam: string;
  tgl_pesan: string;
  tgl_ambil: string | null;
  tgl_wajibkembali: string | null;
  tgl_kembali: string | null;
  status_pinjam: string;
  id_peminjam: string;
  id_admin: string | null;
}
