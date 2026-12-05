-- OPTIONAL. Only to preview the Medicines page. The prices below are INVENTED.
-- Run it, look around, then delete these rows in Admin > Medicines and add your real stock.
insert into public.medicines (name, generic_name, category, manufacturer, strength, form, mrp, price, stock_qty, low_stock_threshold, requires_prescription) values
('Paracetamol', 'Paracetamol', 'Fever & Pain', 'Sample', '500 mg', 'Tablet', 30, 28, 120, 20, false),
('ORS Powder', 'Oral rehydration salts', 'Stomach & Digestion', 'Sample', '21 g', 'Sachet', 25, 22, 8, 10, false),
('Cetirizine', 'Cetirizine', 'Cold & Allergy', 'Sample', '10 mg', 'Tablet', 40, 36, 60, 15, false),
('Amoxicillin', 'Amoxicillin', 'Antibiotics', 'Sample', '500 mg', 'Capsule', 120, 108, 0, 10, true),
('Vitamin C', 'Ascorbic acid', 'Vitamins & Supplements', 'Sample', '500 mg', 'Tablet', 90, 80, 45, 10, false);
