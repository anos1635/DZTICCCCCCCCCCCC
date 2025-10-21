/*
  # Update Categories - Remove Cybers\u00e9curit\u00e9 and Rename Autres to Divers

  1. Changes
    - Update all articles with category "Cybers\u00e9curit\u00e9" to "Divers"
    - Update all articles with category "Autres" to "Divers"
    - This migration ensures no data loss

  2. Notes
    - Articles are preserved, only category names are updated
    - The new category list is: T\u00e9l\u00e9com, Intelligence Artificielle, Mobile et Smartphone, Divers
*/

-- Update Cybers\u00e9curit\u00e9 articles to Divers
UPDATE articles
SET category = 'Divers'
WHERE category = 'Cybers\u00e9curit\u00e9';

-- Update Autres articles to Divers
UPDATE articles
SET category = 'Divers'
WHERE category = 'Autres';