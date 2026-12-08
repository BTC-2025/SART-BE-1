const express = require("express");
const router = express.Router();
const multer = require("multer");

// ─── Middleware ───────────────────────────────────────────────────────────────
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");
const upload = multer({ storage: multer.memoryStorage() });

// ─── Controllers ─────────────────────────────────────────────────────────────
const { registerAdmin, adminLogin } = require("../controllers/authControllers");

const {
  createUser, verifyUser, resendOtp, userLogin,
  sendOTP, VerifyOTP, setPassword,
  updateUser, getSearchSlugs, getAllusers,
  deleteUserById, getProfileUser,
} = require("../controllers/userController");

const {
  createProduct, search, getAllProducts, getProducts,
  updateLogo, getLogo,
  createOffer, getOffer, updateOffer, deleteOffer,
  getByProduct, getBycategory, updatedProduct, deleteProduct,
  getProductsByCategorySubcategorySubsubcategory,
  getProductsBySubsubcategoryId,
} = require("../controllers/menuControllers");

const {
  createCategory, updateCategory, deleteCategory,
  getCategories, getCategory, getCategoriesWithSubcategories,
} = require("../controllers/categoriesControllers");

const {
  createSubCategory, updateSubCategory, deleteSubCategory,
  getSubCategories, getSubCategory,
} = require("../controllers/subCategoriesControllers");

// ✅ FIXED: actual export names are createSub_SubCategory, etc.
const {
  createSub_SubCategory, updateSub_SubCategory, deleteSub_SubCategory,
  getSub_SubCategories, getSub_SubCategory, getSubSubcategoriesByCategory,
} = require("../controllers/sub-subCategoriesControllers");

const {
  addToCart, getCart, updateQuantity,
  removeItemCart, clearCart, getAllCartData,
} = require("../controllers/cartController");

const {
  createPayment, verifyPayment, getOrdersByUser, getStats,
} = require("../controllers/orderController");

const {
  getOrders, updateOrderStatus,
} = require("../controllers/getOrderKitchen");

const {
  createCoupon, getCoupons, getCouponByCode,
  applyCoupon, deleteCoupon,
} = require("../controllers/couponcodeController");

const {
  addAddress, updateAddress, getAddress, getAllAddress, deleteAddress,
} = require("../controllers/address");

const {
  addReview, getReview, getAllReviews, updateReview, deleteReview,
} = require("../controllers/review");

const { createEnquery } = require("../controllers/enqueryController");

const {
  AddWishlist, removeWishlist, AllWishlist,
} = require("../controllers/wishlistController");

const { CreateLogo, GetLogo, UpdateLogo, DeleteLogo } = require("../controllers/logoController");

const { CreateSeo, GetSeo, GetSeoById, UpdateSeo, DeleteSeo } = require("../controllers/seo");

const {
  createPinCode, getPincode, updatePinCode, deletePinCode,
} = require("../controllers/pinController");

const { getSwipers, createSwiper, deleteSwiper } = require("../controllers/swiperController");

const { uploadImage } = require("../middleware/uploadImages");

// ─── Health Check ─────────────────────────────────────────────────────────────
router.get("/", (req, res) => res.json({ message: "API is running ✅" }));

// ─── Admin Auth ───────────────────────────────────────────────────────────────
router.post("/admin/register", registerAdmin);
router.post("/admin/login", adminLogin);

// ─── User Auth ────────────────────────────────────────────────────────────────
router.post("/user/register", createUser);
router.post("/user/verify", verifyUser);
router.post("/user/resend-otp", resendOtp);
router.post("/user/login", userLogin);
router.post("/user/send-otp", sendOTP);
router.post("/user/verify-otp", VerifyOTP);
router.post("/user/set-password", setPassword);
router.put("/user/update/:id", updateUser);
router.get("/user/search-slugs", getSearchSlugs);
router.get("/user/all", verifyToken, isAdmin, getAllusers);
router.delete("/user/:id", verifyToken, isAdmin, deleteUserById);
router.get("/user/profile/:id", getProfileUser);

// ─── Image Upload ─────────────────────────────────────────────────────────────
router.post("/upload", upload.single("file"), uploadImage);

// ─── Products / Menu ──────────────────────────────────────────────────────────
router.post("/product/create", verifyToken, isAdmin, createProduct);
router.put("/product/update/:id", verifyToken, isAdmin, updatedProduct);
router.delete("/product/delete/:id", verifyToken, isAdmin, deleteProduct);
router.get("/product/search", search);
router.get("/product/all", getProducts);
router.get("/product/all/by-subsubcategory", getAllProducts);
router.get("/product/:id", getByProduct);
router.get("/products/category/:categoryId", getBycategory);
router.get("/products/filter", getProductsByCategorySubcategorySubsubcategory);
router.get("/products/sub-subcategory/:subSubcategoryId", getProductsBySubsubcategoryId);
router.get("/products", getProducts);


// ─── Offers ───────────────────────────────────────────────────────────────────
router.post("/offer/create", verifyToken, isAdmin, createOffer);
router.get("/offer", getOffer);
router.put("/offer/update/:id", verifyToken, isAdmin, updateOffer);
router.delete("/offer/delete/:id", verifyToken, isAdmin, deleteOffer);

// ─── Categories ───────────────────────────────────────────────────────────────
router.post("/category/create", verifyToken, isAdmin, createCategory);
router.put("/category/update/:id", verifyToken, isAdmin, updateCategory);
router.delete("/category/delete/:id", verifyToken, isAdmin, deleteCategory);
router.get("/category/all", getCategories);
router.get("/category/:id", getCategory);
router.get("/categories/with-subcategories", getCategoriesWithSubcategories);

// ─── Subcategories ────────────────────────────────────────────────────────────
router.post("/subcategory/create", verifyToken, isAdmin, createSubCategory);
router.put("/subcategory/update/:id", verifyToken, isAdmin, updateSubCategory);
router.delete("/subcategory/delete/:id", verifyToken, isAdmin, deleteSubCategory);
router.get("/subcategory/all", getSubCategories);
router.get("/subcategory/:id", getSubCategory);

// ─── Sub-Subcategories ────────────────────────────────────────────────────────
router.post("/sub-subcategory/create", verifyToken, isAdmin, createSub_SubCategory);
router.put("/sub-subcategory/update/:id", verifyToken, isAdmin, updateSub_SubCategory);
router.delete("/sub-subcategory/delete/:id", verifyToken, isAdmin, deleteSub_SubCategory);
router.get("/sub-subcategory/all", getSub_SubCategories);
router.get("/sub-subcategory/:id", getSub_SubCategory);
router.get("/sub-subcategory/by-category/:categoryId", getSubSubcategoriesByCategory);

// ─── Cart ─────────────────────────────────────────────────────────────────────
router.post("/cart/add", addToCart);
router.get("/cart/:userId", getCart);
router.put("/cart/update", updateQuantity);
router.delete("/cart/remove", removeItemCart);
router.delete("/cart/clear/:userId", clearCart);
router.get("/cart/all/data", verifyToken, isAdmin, getAllCartData);

// ─── Orders ───────────────────────────────────────────────────────────────────
router.post("/order/create", createPayment);
router.post("/order/verify", verifyPayment);
router.get("/order/user/:userId", getOrdersByUser);
router.get("/order/stats", verifyToken, isAdmin, getStats);

// ─── Kitchen / Order Management ───────────────────────────────────────────────
router.get("/kitchen/orders", verifyToken, isAdmin, getOrders);
router.put("/kitchen/order/status/:id", verifyToken, isAdmin, updateOrderStatus);

// ─── Coupons (Normal Admin) ───────────────────────────────────────────────────
router.post("/coupon/create", verifyToken, isAdmin, createCoupon);
router.get("/coupon/all", getCoupons);
router.get("/coupon/:code", getCouponByCode);
router.post("/coupon/apply", applyCoupon);
router.delete("/coupon/delete/:id", verifyToken, isAdmin, deleteCoupon);

// ─── Address ──────────────────────────────────────────────────────────────────
router.post("/address/add", addAddress);
router.put("/address/update/:id", updateAddress);
router.get("/address/:userId", getAddress);
router.get("/address/all/data", verifyToken, isAdmin, getAllAddress);
router.delete("/address/delete/:id", deleteAddress);

// ─── Wishlist ─────────────────────────────────────────────────────────────────
router.post("/wishlist/add", AddWishlist);
router.get("/wishlist/:userId", AllWishlist);
router.delete("/wishlist/remove", removeWishlist);

// ─── Reviews ──────────────────────────────────────────────────────────────────
router.post("/review/add", addReview);
router.get("/review/:productId", getReview);
router.get("/review/all/data", verifyToken, isAdmin, getAllReviews);
router.put("/review/update/:id", updateReview);
router.delete("/review/delete/:id", verifyToken, isAdmin, deleteReview);

// ─── Enquiry ──────────────────────────────────────────────────────────────────
router.post("/enquiry/create", createEnquery);


// ─── Logo ─────────────────────────────────────────────────────────────────────
router.post("/logo/create", verifyToken, isAdmin, CreateLogo);
router.get("/logo", GetLogo);
router.put("/logo/update/:id", verifyToken, isAdmin, UpdateLogo);
router.delete("/logo/delete/:id", verifyToken, isAdmin, DeleteLogo);

// ─── SEO ──────────────────────────────────────────────────────────────────────
router.post("/seo/create", verifyToken, isAdmin, CreateSeo);
router.get("/seo/all", GetSeo);
router.get("/seo/:id", GetSeoById);
router.put("/seo/update/:id", verifyToken, isAdmin, UpdateSeo);
router.delete("/seo/delete/:id", verifyToken, isAdmin, DeleteSeo);

// ─── Pincode ──────────────────────────────────────────────────────────────────
router.post("/pincode/create", verifyToken, isAdmin, createPinCode);
router.get("/pincode/all", getPincode);
router.put("/pincode/update/:id", verifyToken, isAdmin, updatePinCode);
router.delete("/pincode/delete/:id", verifyToken, isAdmin, deletePinCode);

// ─── Swipers ──────────────────────────────────────────────────────────────────
router.post("/swiper/create", verifyToken, isAdmin, createSwiper);
router.get("/swiper/all", getSwipers);
router.delete("/swiper/delete/:id", verifyToken, isAdmin, deleteSwiper);

module.exports = router;