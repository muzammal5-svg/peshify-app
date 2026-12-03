-- Update Easypaisa payment account number to +92 3417359571 (03417359571)
UPDATE public.payment_accounts
SET account_number = '03417359571'
WHERE method = 'easypaisa';
