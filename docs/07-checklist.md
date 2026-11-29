# ShopAI: Verification Checklist

Used in Phase 8. Go through every item against the running application and the code.

- [ ] Backend starts on port 8000 with no errors and connects to SQL Server
- [ ] Tables Users, Products, Orders and OrderItems exist and Products holds the seeded rows
- [ ] Swagger lists auth, products, order and chat endpoints
- [ ] Register then login returns a signed JWT and user details; the token decodes with the HS256 secret and contains an expiry
- [ ] A tampered or expired token is rejected with 401
- [ ] GET /api/products returns all seeded products; the category filter works; GET /api/products/{id} works and returns 404 for an unknown id
- [ ] Protected endpoints return 401 without a token
- [ ] Frontend starts on port 4200 with no console errors
- [ ] Home and Products pages show product cards; clicking a card opens the detail page
- [ ] Add to Cart updates the navbar badge; the cart page supports quantity change and remove
- [ ] Checkout validates the form, creates an order and shows a success screen; the order row and its items exist in SQL Server
- [ ] Orders page lists the order as Pending; Cancel changes it to Cancelled; cancelling again is rejected
- [ ] The floating chatbot appears on every page and returns replies
- [ ] Recommendations and comparisons return relevant answers based on real products
- [ ] Asking the chatbot about an order returns its real status; asking it to cancel a Pending order cancels it in the database; another user's order cannot be cancelled
- [ ] With an empty or wrong AI key, the chatbot returns the fallback message instead of an error
- [ ] Restarting the backend keeps all users, products and orders
- [ ] The AI key and JWT secret appear nowhere in the frontend code, browser network calls or the repository
