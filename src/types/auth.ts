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

export type AuthUser = {
  type: "admin" | "peminjam";
  data: IAdmin | IPeminjam;
};
