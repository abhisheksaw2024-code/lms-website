-- DropForeignKey
ALTER TABLE "digital_product_purchases" DROP CONSTRAINT "digital_product_purchases_userId_fkey";

-- DropForeignKey
ALTER TABLE "digital_product_purchases" DROP CONSTRAINT "digital_product_purchases_productId_fkey";

-- DropForeignKey
ALTER TABLE "affiliate_clicks" DROP CONSTRAINT "affiliate_clicks_productId_fkey";

-- DropForeignKey
ALTER TABLE "wishlist_items" DROP CONSTRAINT "wishlist_items_userId_fkey";

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "isEmailVerified" SET DEFAULT false;

-- AlterTable
ALTER TABLE "courses" DROP COLUMN "instructor",
DROP COLUMN "level",
DROP COLUMN "requirements",
DROP COLUMN "whatYouLearn";

-- DropTable
DROP TABLE "digital_products";

-- DropTable
DROP TABLE "digital_product_purchases";

-- DropTable
DROP TABLE "affiliate_products";

-- DropTable
DROP TABLE "affiliate_clicks";

-- DropTable
DROP TABLE "blog_posts";

-- DropTable
DROP TABLE "resources";

-- DropTable
DROP TABLE "wishlist_items";

-- DropTable
DROP TABLE "newsletter_subscribers";
