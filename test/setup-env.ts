import 'dotenv/config';

// Tes e2e memuat AppModule langsung (tanpa main.ts), jadi variabel lingkungan harus disiapkan di sini.
// Nilai bawaan ini hanya untuk tes dan tidak dipakai di luar tes.
process.env.JWT_SECRET ??= 'rahasia-khusus-tes-e2e-yang-cukup-panjang-1234567890';
