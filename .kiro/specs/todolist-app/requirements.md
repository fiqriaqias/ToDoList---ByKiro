# Requirements Document

## Introduction

Aplikasi TodoList Frontend adalah aplikasi web sederhana berbasis HTML, CSS, dan JavaScript murni (vanilla) yang memungkinkan pengguna untuk mengelola daftar tugas (todo) sehari-hari. Aplikasi ini berjalan sepenuhnya di sisi klien (browser) tanpa memerlukan backend server. Pengguna dapat menambahkan, menyelesaikan, menghapus, dan memfilter tugas dengan antarmuka yang bersih dan responsif.

## Glossary

- **App**: Aplikasi TodoList Frontend yang berjalan di browser.
- **Todo_Item**: Satu entri tugas yang memiliki teks deskripsi, status (selesai/belum), dan ID unik.
- **Todo_List**: Kumpulan semua Todo_Item yang dikelola oleh App.
- **Input_Field**: Elemen form teks tempat pengguna mengetikkan deskripsi tugas baru.
- **Add_Button**: Tombol yang memicu penambahan Todo_Item baru ke Todo_List.
- **Filter**: Kontrol UI yang memungkinkan pengguna melihat subset Todo_Item berdasarkan status.
- **Local_Storage**: Mekanisme penyimpanan browser yang digunakan App untuk menyimpan data Todo_List secara persisten.
- **Validator**: Komponen logika yang memvalidasi input pengguna sebelum menambahkan Todo_Item.

## Requirements

### Requirement 1: Menambahkan Tugas Baru

**User Story:** Sebagai pengguna, saya ingin menambahkan tugas baru ke daftar, sehingga saya dapat mencatat hal-hal yang perlu saya kerjakan.

#### Acceptance Criteria

1. THE App SHALL menampilkan Input_Field dan Add_Button pada halaman utama.
2. WHEN pengguna mengetikkan teks pada Input_Field dan menekan Add_Button, THE App SHALL menambahkan Todo_Item baru dengan teks tersebut ke Todo_List.
3. WHEN pengguna mengetikkan teks pada Input_Field dan menekan tombol Enter, THE App SHALL menambahkan Todo_Item baru dengan teks tersebut ke Todo_List.
4. WHEN Todo_Item berhasil ditambahkan, THE App SHALL mengosongkan Input_Field.
5. IF Input_Field kosong atau hanya berisi spasi saat Add_Button ditekan atau tombol Enter ditekan, THEN THE Validator SHALL mencegah penambahan Todo_Item dan menampilkan pesan kesalahan kepada pengguna; pesan kesalahan tersebut SHALL hilang secara otomatis ketika pengguna mulai mengetik kembali di Input_Field.
6. WHEN Todo_Item baru berhasil ditambahkan ke Todo_List, THE App SHALL menetapkan status Todo_Item tersebut sebagai belum selesai.
7. IF teks yang dimasukkan pengguna (setelah di-trim) kurang dari 3 karakter, THEN THE Validator SHALL mencegah penambahan Todo_Item dan menampilkan pesan kesalahan yang menginformasikan batas minimum 3 karakter.
8. IF teks yang dimasukkan pengguna melebihi 50 karakter, THEN THE Validator SHALL mencegah penambahan Todo_Item dan menampilkan pesan kesalahan yang menginformasikan batas maksimum 50 karakter.

---

### Requirement 2: Menampilkan Daftar Tugas

**User Story:** Sebagai pengguna, saya ingin melihat semua tugas saya dalam satu daftar, sehingga saya dapat mengetahui apa saja yang perlu dikerjakan.

#### Acceptance Criteria

1. THE App SHALL menampilkan semua Todo_Item dalam Todo_List secara berurutan dari yang paling baru ditambahkan (urutan menurun berdasarkan waktu penambahan; item terakhir ditambahkan muncul di posisi teratas).
2. IF Todo_List kosong, THEN THE App SHALL menampilkan pesan teks yang menginformasikan pengguna bahwa belum ada tugas yang ditambahkan.
3. THE App SHALL menampilkan teks deskripsi setiap Todo_Item secara penuh; karena batas maksimum deskripsi adalah 50 karakter, tidak diperlukan truncation pada tampilan.
4. THE App SHALL membedakan tampilan visual antara Todo_Item yang sudah selesai dan yang belum selesai dengan menerapkan strikethrough (teks dicoret) pada teks deskripsi Todo_Item yang berstatus selesai.

---

### Requirement 3: Menandai Tugas Sebagai Selesai

**User Story:** Sebagai pengguna, saya ingin menandai tugas sebagai selesai, sehingga saya dapat melacak progres pekerjaan saya.

#### Acceptance Criteria

1. THE App SHALL menampilkan sebuah checkbox pada setiap Todo_Item; status awal checkbox SHALL mencerminkan status Todo_Item saat ini (dicentang jika selesai, tidak dicentang jika belum selesai).
2. WHEN pengguna mencentang checkbox pada Todo_Item yang belum selesai, THE App SHALL mengubah status Todo_Item tersebut menjadi selesai.
3. WHEN pengguna menghilangkan centang checkbox pada Todo_Item yang sudah selesai, THE App SHALL mengubah status Todo_Item tersebut menjadi belum selesai.
4. WHEN status Todo_Item berubah, THE App SHALL memperbarui tampilan visual Todo_Item tersebut (termasuk strikethrough pada teks) dalam waktu ≤ 300ms tanpa memuat ulang halaman.
5. WHEN App dimuat ulang, THE App SHALL menampilkan status setiap Todo_Item sesuai dengan status yang tersimpan di Local_Storage.

---

### Requirement 4: Menghapus Tugas

**User Story:** Sebagai pengguna, saya ingin menghapus tugas yang tidak relevan, sehingga daftar saya tetap bersih dan terorganisir.

#### Acceptance Criteria

1. THE App SHALL menampilkan tombol hapus pada setiap Todo_Item.
2. WHEN pengguna menekan tombol hapus pada sebuah Todo_Item, THE App SHALL menghapus Todo_Item tersebut dari Todo_List secara permanen.
3. WHEN Todo_Item dihapus, THE App SHALL memperbarui tampilan Todo_List dalam waktu ≤ 100ms tanpa memuat ulang halaman.
4. IF operasi penghapusan Todo_Item ke Local_Storage gagal, THEN THE App SHALL menampilkan pesan kesalahan kepada pengguna dan mempertahankan Todo_Item tersebut dalam Todo_List.

---

### Requirement 5: Memfilter Daftar Tugas

**User Story:** Sebagai pengguna, saya ingin memfilter daftar tugas berdasarkan statusnya, sehingga saya dapat fokus pada tugas yang relevan.

#### Acceptance Criteria

1. THE App SHALL menyediakan tiga opsi Filter: "Semua", "Aktif" (belum selesai), dan "Selesai".
2. WHEN App pertama kali dimuat, THE App SHALL menerapkan Filter "Semua" sebagai filter default.
3. WHEN pengguna memilih Filter "Semua", THE App SHALL menampilkan seluruh Todo_Item dalam Todo_List.
4. WHEN pengguna memilih Filter "Aktif", THE App SHALL menampilkan hanya Todo_Item dengan status belum selesai.
5. WHEN pengguna memilih Filter "Selesai", THE App SHALL menampilkan hanya Todo_Item dengan status selesai.
6. IF tidak ada Todo_Item yang cocok dengan Filter yang aktif, THEN THE App SHALL menampilkan pesan teks yang menginformasikan pengguna bahwa tidak ada tugas untuk filter tersebut.
7. THE App SHALL menandai opsi Filter yang sedang aktif dengan indikator visual yang dapat dibedakan (misalnya, border atau background berbeda) agar pengguna mengetahui filter yang sedang diterapkan.

---

### Requirement 6: Persistensi Data

**User Story:** Sebagai pengguna, saya ingin tugas-tugas saya tersimpan secara otomatis, sehingga data tidak hilang ketika saya menutup atau memuat ulang browser.

#### Acceptance Criteria

1. WHEN pengguna menambahkan, menyelesaikan, atau menghapus Todo_Item, THE App SHALL menyimpan keadaan terbaru Todo_List ke Local_Storage.
2. WHEN App dimuat di browser, THE App SHALL membaca data Todo_List dari Local_Storage dan menampilkannya.
3. IF Local_Storage tidak mengandung data Todo_List, THEN THE App SHALL memulai dengan Todo_List kosong.
4. IF data di Local_Storage tidak dapat di-parse atau di-deserialize, THEN THE App SHALL menghapus data yang rusak dari Local_Storage, menampilkan pesan kesalahan yang menginformasikan pengguna bahwa data tersimpan tidak dapat dibaca, dan merender Todo_List kosong.

---

### Requirement 7: Menghapus Semua Tugas Selesai

**User Story:** Sebagai pengguna, saya ingin menghapus semua tugas yang sudah selesai sekaligus, sehingga saya dapat membersihkan daftar dengan cepat.

#### Acceptance Criteria

1. WHILE terdapat setidaknya satu Todo_Item dengan status selesai, THE App SHALL menampilkan tombol "Hapus Selesai".
2. WHILE tidak ada Todo_Item dengan status selesai, THE App SHALL menyembunyikan tombol "Hapus Selesai".
3. WHEN pengguna menekan tombol "Hapus Selesai", THE App SHALL meminta konfirmasi dari pengguna sebelum melanjutkan penghapusan.
4. WHEN pengguna mengkonfirmasi penghapusan, THE App SHALL menghapus semua Todo_Item dengan status selesai dari Todo_List.
5. IF operasi penghapusan massal ke Local_Storage gagal, THEN THE App SHALL menampilkan pesan kesalahan kepada pengguna dan mempertahankan semua Todo_Item yang gagal dihapus dalam Todo_List.

---

### Requirement 8: Tampilan Ringkasan

**User Story:** Sebagai pengguna, saya ingin melihat ringkasan jumlah tugas, sehingga saya dapat mengetahui seberapa banyak tugas yang masih harus dikerjakan.

#### Acceptance Criteria

1. THE App SHALL selalu menampilkan teks ringkasan di bagian bawah Todo_List, terlepas dari jumlah Todo_Item yang ada.
2. THE App SHALL menampilkan teks ringkasan dalam format "[N] tugas tersisa" di mana N adalah jumlah Todo_Item dengan status belum selesai.
3. IF tidak ada Todo_Item yang belum selesai (N=0), THEN THE App SHALL menampilkan teks "0 tugas tersisa".
4. WHEN jumlah Todo_Item yang belum selesai berubah, THE App SHALL memperbarui tampilan ringkasan dalam waktu ≤ 100ms.
