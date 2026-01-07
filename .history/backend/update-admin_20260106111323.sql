UPDATE users SET password = '$2a$10$3Z/3C36DNaI49c64jUjZdOGqW8ku.u.K27kNfskxsxg8.SFpT7Kle' WHERE email = 'admin@travelbook.com';
SELECT id, name, email, role FROM users WHERE email = 'admin@travelbook.com';
