INSERT INTO tenants (id, name, tax_registration_number) VALUES
('ten_demo', '株式会社GoodWorld', 'T1234567890123');

INSERT INTO users (id, tenant_id, email, name, role) VALUES
('usr_owner', 'ten_demo', 'owner@goodworld.example', '山田 太郎', 'owner'),
('usr_worker', 'ten_demo', 'worker@goodworld.example', '佐藤 花子', 'worker');

INSERT INTO customers (id, tenant_id, name, email, customer_type, payment_terms) VALUES
('cus_sample', 'ten_demo', '株式会社サンプル', 'billing@example.com', 'client', 'end_of_next_month'),
('cus_vendor', 'ten_demo', '株式会社仕入先A', 'vendor@example.com', 'vendor', 'end_of_next_month');

INSERT INTO invoices (id, tenant_id, customer_id, number, status, subtotal_amount, tax_amount, total_amount, amount_due, issue_date, due_date) VALUES
('inv_demo_001', 'ten_demo', 'cus_sample', 'INV-2024-0001', 'sent', 100000, 10000, 110000, 110000, '2024-05-31', '2024-06-30');

INSERT INTO invoice_items (id, tenant_id, invoice_id, description, quantity, unit_amount, tax_rate, amount) VALUES
('ii_demo_001', 'ten_demo', 'inv_demo_001', 'システム開発支援', 1, 100000, 10.0, 100000);
