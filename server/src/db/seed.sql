-- Sample Dallas College courses for local testing
INSERT INTO courses (code, title) VALUES
  ('COSC 1436', 'Programming Fundamentals I'),
  ('COSC 1437', 'Programming Fundamentals II'),
  ('COSC 2436', 'Programming Fundamentals III'),
  ('MATH 2413', 'Calculus I'),
  ('MATH 2414', 'Calculus II'),
  ('MATH 2305', 'Discrete Mathematics'),
  ('PHYS 2425', 'University Physics I'),
  ('ENGL 1302', 'Composition II')
ON CONFLICT (code) DO NOTHING;
