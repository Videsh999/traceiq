-- Global item categories (not demo-specific)

insert into public.item_categories (slug, name, icon) values
  ('electronics', 'Electronics', 'smartphone'),
  ('bags', 'Bags & backpacks', 'backpack'),
  ('wallets', 'Wallets & purses', 'wallet'),
  ('keys', 'Keys & access cards', 'key'),
  ('bottles', 'Bottles & flasks', 'bottle'),
  ('clothing', 'Clothing & accessories', 'shirt'),
  ('documents', 'Documents & IDs', 'id'),
  ('earphones', 'Earphones & audio', 'headphones'),
  ('jewelry', 'Jewelry', 'gem'),
  ('other', 'Other', 'box')
on conflict (slug) do nothing;
