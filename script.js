////////////////////////////////////////////////////////////////////////////////////////
//  COMP 3512 --- ASSIGNMENT 02 ----> EASY COMMERCE
//  HASSAN JARJU
////////////////////////////////////////////////////////////////////////////////////////
document.addEventListener('DOMContentLoaded', () => {

// SAP Pages 
const pages = {
   home: document.querySelector(".homepage-container"),
   browse: document.querySelector(".main-product-container"),
   cart: document.querySelector(".shopping-cart"),
   productDetail: document.querySelector(".product-detail"),
};



/**
 * Used to dynamically change pages without the need to navigate to a completely different HTML page. 
 * This uses Single Page Application SPA for dynamic changes.
 * @param {string} pageName - The page the user will be directed to.
 */
function showPage(pageName) {

   // hide all pages
   for (const page of Object.values(pages)){
      page.classList.add("hidden");
   }

   // Show the requested page
   pages[pageName].classList.remove("hidden");

   // Run a function based on where the user navigates to.
   if (pageName === "cart"){
      renderShoppingCart();
   }

   if (pageName === "browse"){
      initializeFilterOptions();
   }

   if (pageName === "home"){
      loadRandomProducts();
   }
}

// Find all navigation links
const navigationLinks = document.querySelectorAll("[data-page]");

// Add click events to the links
navigationLinks.forEach(link => {
   link.addEventListener("click", event => {
      // Prevent the default link behavior
      event.preventDefault();

      // Get the requested page
      const pageName = link.dataset.page;

      // Switch to that page
      showPage(pageName);
   })
})


const homePageContainerGrid = document.querySelector(".homepage-product-grid");

// To open up the about page.
const checkoutAboutPopUp = document.querySelector("#aboutPage"); 
const checkoutAboutButton = document.querySelector("#aboutBtn");
checkoutAboutButton.addEventListener("click", () => {
   checkoutAboutPopUp.showModal();
});

// Closing the about page
document.querySelectorAll(".close-page, .about-close-form").forEach(button => {
   button.addEventListener("click", () => {
      checkoutAboutPopUp.close();
   });
});

const nextButton = document.querySelector("#nxtBtn");
const previousButton = document.querySelector("#prevBtn");


// Global variable containing the current items stored in the shopping cart.
const shoppingCart = JSON.parse(localStorage.getItem("shoppingCart")) || [];

// Saves the shoppingCart items 
function saveShoppingCart(){
   localStorage.setItem("shoppingCart", JSON.stringify(shoppingCart));
}

const displayShoppingCartItemNum = document.querySelector(".cart-icon");

// Global variable for the total number of items in the cart.
let shoppingCartState = 0;

/**
 * Used to notify the user if a product is in their cart. Displays a pop-up indicator of how many "distinct" products are 
 * inside their cart.
 */
function updateCartBadge(){
   shoppingCartState = shoppingCart.length;
   displayShoppingCartItemNum.textContent = shoppingCartState > 0
      ? String(shoppingCartState)
      : "";
   displayShoppingCartItemNum.classList.toggle("hidden", shoppingCartState === 0);
}

// Restore the cart badge from the saved cart when the page loads.
updateCartBadge();

// Global variable for the total value of the items in the cart.
let totalCartValueAmount = 0;


// For navigating the browse page forward
nextButton.addEventListener("click", () => {
   const totalPages = Math.ceil(displayedProducts.length / productsPerPage); // Represents the approximate pages necessary to display all products
   if (currentPage < totalPages) {
      currentPage++;
      renderPage();
   }
});

// For navigating the browse page backwards
previousButton.addEventListener("click", () => {
   if (currentPage > 1) {
      currentPage--;
      renderPage();
   }
});

/** Holds product objects created from the JSON data. */
const productsArray = [];
const productsPerPage = 21;
let displayedProducts = productsArray;

// Used for page navigation. 
let currentPage = 1;

/**
 * Displays the products for the current page and updates the pagination controls.
 * Video used for reference: https://www.youtube.com/watch?v=fK8VAaqwfog&t=86s
 */
function renderPage() {
   // Calculates the total number of pages needed to display all products.
   const totalPages = Math.ceil(displayedProducts.length / productsPerPage);

   // Makes sure the current page stays within the valid page range.
   currentPage = Math.min(Math.max(currentPage, 1), Math.max(totalPages, 1));

   // Calculates the starting index of the products to display.
   const start = (currentPage - 1) * productsPerPage;

   // Extracts the products that belong to the current page.
   const pageProducts = displayedProducts.slice(start, start + productsPerPage);

   // Clears the existing product cards from the product grid.
   productGridContainer.replaceChildren();

   // Creates and adds a product card for each product on the current page.
   for (const product of pageProducts) {
      productGridContainer.append(createProductCard(product));
   }

   // Disables the previous button when the user is on the first page.
   previousButton.disabled = currentPage === 1;
   // Disables the next button when the user reaches the last page.
   nextButton.disabled = currentPage >= totalPages;
   // Updates the page information displayed to the user.
   document.querySelector("#pageInfo").textContent =
      totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : "Page 0 of 0";
};

// An event Listener (Even delegation) that deletes a listed product.
document.querySelector(".cart-items").addEventListener("click", (event) => {

   // check whether the clicked element is a remove button
   const button = event.target.closest(".remove-cart-item");
   
   if (!button){
      return;
   }

   // Get the product ID from the button
   const productId = button.dataset.id;

   // Find the product in the shopping cart
   const productIndex = shoppingCart.findIndex(product => 
      String(product.id) === productId
   );

   // Remove that product from the array
   if (productIndex !== -1){
      shoppingCart.splice(productIndex, 1);
   }

   // Update the displayed shopping cart
   saveShoppingCart();
   renderShoppingCart();

   
});

/////////////////////////////////////////////////////////////////////////////////////////
///////                    SHOPPING CART SECTION
/////////////////////////////////////////////////////////////////////////////////////////

/**
 * Displays the items inside the shopping cart Array into the HTML.
 * Enables user to change shipping and country options.
 * @returns nothing if there are no items inside the shopping cart.
 */
function renderShoppingCart(){
   
   const itemLists = document.querySelector(".item-list");
   const shippingMethod = document.querySelector("#shipping-method");
   const shippingRegion = document.querySelector("#shipping-region");
   const checkOutButton = document.querySelector(".checkout-button");
   const noItemsInCart = document.querySelector(".no-items-in-cart");
   const totalShippingCost = document.querySelector(".shipping-cost");
   const merchandisePrice = document.querySelector(".total-merchandise-price");
   const cartTotal = document.querySelector(".cart-total-price");
   const taxPrice = document.querySelector(".tax-charge");

   updateCartBadge();
   itemLists.replaceChildren();
   // toggles hidden css if shoppingCart has zero items.
   // Disables the buttons.
   noItemsInCart.classList.toggle("hidden", shoppingCart.length > 0);
   shippingMethod.disabled = shoppingCart.length === 0;
   shippingRegion.disabled = shoppingCart.length === 0;
   checkOutButton.disabled = shoppingCart.length === 0;

   if (shoppingCart.length === 0) {
      totalShippingCost.textContent = "$0.00";
      merchandisePrice.textContent = "$0.00";
      taxPrice.textContent = "$0.00";
      cartTotal.textContent = "$0.00";

   return;
}
   // Total cost from product's cost and quantity
   let totalcosts = 0;


   // Render the products from each item in the shopping cart.
   for (const product of shoppingCart){
      const tr = document.createElement("tr");
      const cartItem = document.createElement("td");
      cartItem.classList.add("cart-item");
      const productButton = document.createElement("button");
      productButton.classList.add("remove-cart-item");
      productButton.dataset.id = product.id;
      productButton.type = "button";
      productButton.ariaLabel = `Remove ${product.title}`;
      productButton.textContent = "−";
      const img = document.createElement("img");
      img.src = product.images[0];
      img.alt = product.title;
      const span = document.createElement("span");
      span.textContent = product.title;
      cartItem.append(productButton, img, span);

      const productPrice = document.createElement("td");
      productPrice.textContent = `$${Number(product.price).toFixed(2)}`;

      const productQuantity = document.createElement("td");
      productQuantity.textContent = String(product.quantity);

      const productSubtotal = document.createElement("td");
      productSubtotal.textContent = `$${(Number(product.price) * product.quantity).toFixed(2)}`;
      totalcosts += Number(product.price) * Number(product.quantity);

      tr.append(cartItem, productPrice, productQuantity, productSubtotal);
      itemLists.appendChild(tr);
   }

   

   // Summary section
   let shippingCost = 0;
   const taxRate = 0.05;


   /**
    * Changes the shipping cost depending on the shipping method and shipping region. 
    * Applies tax charge if Canada is selected.
    */
   function updateShippingCost(){
      // Get the CURRENT selections
      const selectedMethod = shippingMethod.value;
      const selectedRegion = shippingRegion.value;

      // Calculate the shipping cost
      if (selectedMethod === "Standard") {
         
         if (selectedRegion === "Canada"){
            shippingCost = 10;
         }else if (selectedRegion === "United States"){
            shippingCost = 15;
         } else {
            shippingCost = 20;
         }
      } else if (selectedMethod === "Express") {
         
         if (selectedRegion === "Canada"){
            shippingCost = 25;
         } else if (selectedRegion === "United States") {
            shippingCost = 25;
         } else {
            shippingCost = 30;
         }
      } else if (selectedMethod === "Priority"){

         if (selectedRegion === "Canada"){
            shippingCost = 35;
         } else {
            shippingCost = 50;
         }
      }

      // Displays shipping cost
      totalShippingCost.textContent = `$${shippingCost.toFixed(2)}`;

      // Displays the merchandise cost
      merchandisePrice.textContent = `$${totalcosts.toFixed(2)}`;

      // Tax is 5% only when Canada is selected
      let tax = 0;

      if (selectedRegion === "Canada"){
         tax = totalcosts * taxRate;
      }

      // Display the tax
      taxPrice.textContent = `$${tax.toFixed(2)}`;

      // Calculate and display the final cart total
      const finalTotal = totalcosts + shippingCost + tax;


      cartTotal.textContent = `$${new Intl.NumberFormat("en-US", {
         minimumFractionDigits: 2,
         maximumFractionDigits: 2
      }).format(finalTotal)}`;
   };

   // Run when the user changes either dropdown
   shippingMethod.addEventListener("change", updateShippingCost);
   shippingRegion.addEventListener("change", updateShippingCost);

   // Initial shipping cost when the cart opens
   updateShippingCost();


   const totalMerchandiseCost = document.querySelector(".total-merchandise-price");

   // Converts total cost into a formatted price. 
   // Credit: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat
   totalMerchandiseCost.textContent = `$${new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
   }).format(totalcosts)}`;

   // clears filled/processed information and directs user back to the homepage.
   checkOutButton.onclick = () => {
   // Clear the shopping cart array
   shoppingCart.length = 0;
   updateCartBadge();
   totalMerchandiseCost.textContent = "$0.00";
   totalShippingCost.textContent = "$0.00";
   taxPrice.textContent = "$0.00";
   cartTotal.textContent = "$0.00";

   saveShoppingCart();
   
   // Re-render the shopping cart
   renderShoppingCart();

   showToast("Checkout complete! Thank you for your order.");
   showPage("home");

   };
}

/** Selects the div container of which the product card will be added. */
const productGridContainer = document.querySelector(".product-grid");

// Adds a click event listener to the product grid using event delegation.
productGridContainer.addEventListener("click", (event) => {

   // Identifies whether the user clicked a product image or an Add to Cart button.
   const clickedControl = event.target.closest(".product-img, .browse-add-to-cart");

   // Stops execution if the click wasn't on either element or wasn't inside the product grid.
   if (!clickedControl || !productGridContainer.contains(clickedControl)) {
      return;
   }

   // Finds the product card containing hte clicked element.
   const productCard = clickedControl.closest(".product-card");
   
   // Finds the matching product in the products array using its ID.
   const product = productsArray.find(
      item => String(item.id) === productCard?.dataset.productId
   );

   // Checks whether a matching product was found.
   if (product) {
      if (clickedControl.matches(".browse-add-to-cart")) {
         addtoShoppingCart(product, 1);
         // Otherwise, redirects the user to the product information page.
      } else {
         directToProductInfoPage(product);
      }
   }
});

/**
 * Creates a Product instance by copying properties from the product data.
 * @param {Object} product - Product data loaded from the JSON file.
 * Object.assign was found online at: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/assign
 */
function Product(product){
   Object.assign(this, product);
   this.quantity = 1;
}

/**
 * Builds a product card element from product data.
 * @param {Object} product - Product data used for the card's content.
 * @returns {HTMLElement} The completed product card.
 */
function createProductCard(product){
   const articleElement = document.createElement("article");
   articleElement.classList.add("product-card");
   articleElement.dataset.productId = String(product.id);

   const newImg = document.createElement("img");
   newImg.classList.add("product-img");
   newImg.src = product.images[0];
   newImg.alt = product.title;
   
   const productFooter = document.createElement("div");
   productFooter.classList.add("product-footer");
   
   const productMeta = document.createElement("div");
   productMeta.classList.add("product-meta");

   const productTitle = document.createElement("p");
   productTitle.textContent = product.title;
   
   const productPrice = document.createElement("p");
   productPrice.textContent = "$" + product.price;
   
   const productInfoButton = document.createElement("button");
   productInfoButton.type = "button";
   productInfoButton.textContent = "Add to Cart";
   productInfoButton.classList.add("browse-add-to-cart");

   articleElement.append(newImg);
   articleElement.append(productFooter);
   productFooter.append(productMeta);
   productMeta.append(productTitle);
   productMeta.append(productPrice);
   productFooter.append(productInfoButton);

   return articleElement;
}


/**
 * Retrieves the JSON data from the provided link and passes that to the CreateProduct function to push into an Array.
 */
async function main(){
   // Starts an HTTP request from the browser to the server hosting your page.
   // fetch returns a "promise": an object representing a result that will be available later.
   await fetch('https://dummyjson.com/products?limit=100')
   // response will hold the Response object, which includes information such as the HTTP status. It does not contain the parsed JavaScript data
   .then(response => {
      if (!response.ok) throw new Error (`HTTP ${response.status}`);
      return response.json();
   })
   .then (data => {
      // console.log(data.products);
      createProduct(data.products);
   })
}

/**
 * Loops over data found in fetched request and pushes all products into an Array.
 */
function createProduct(products){

   for (let p of products) {
      const product = new Product(p);
      productsArray.push(product);
      // console.log(product);
   }
};


/**
 * A helper function for generating full, half, or blank stars.
 * @param {float} rating - The rating number to be generated. 
 * @returns formatted stars.
 */
function generateStars(rating){
   const stars = document.createElement("span");
   stars.className = "rating-stars";
   stars.setAttribute("aria-label", `${rating} out of 5 stars`);

   // Loops over stars 1-5. Depending on the rating value, assign either full-half- or empty for the class.
   for (let i = 0; i < 5; i++){
      const star = document.createElement("span");
      star.className =
         rating >= i + 1 ? "full-star":
         rating >= i + 0.5 ? "half-star":
         "empty-star";
      star.textContent = star.className === "empty-star" ? "☆" : "★";
      stars.append(star);
   }

   return stars;
};


/**
 * Adds a product to the shopping cart, updates its quantity if it is already there, and recalculates the total number 
 * of items and the total price.
 * @param {Object} product - The product being added  
 */
function addtoShoppingCart(product, quantity = Number(product.quantity) || 1){

   // add product to shopping cart
   const quantityToAdd = quantity;
   const existingItem = shoppingCart.find(item => item.id === product.id);

   if (existingItem){
      existingItem.quantity += quantityToAdd;
   } else {
      // copies the properties of the product object with the updated quantity and adds it to the shoppingCart list.
      shoppingCart.push({
         ...product, quantity: quantityToAdd
      });
   }

   // Saves to the local storage
   saveShoppingCart();
   // The badge counts distinct products, not their selected quantities.
   updateCartBadge();

   // recaculates total price
   totalCartValueAmount = Number(
      shoppingCart.reduce((total, item) => total + Number(item.price) * item.quantity, 0).toFixed(2)
   );

   // Displays confirmation message
   showToast("Product successfully added to the cart");
   // console.log(shoppingCart, shoppingCartState, totalCartValueAmount);

};

// Used for the showToast function to display a specific message based on a condition.
let toastTimer;

/**
 * Used to display a toaster message when the user adds a product to their cart, or completes an order.
 * @param {} message 
 */
function showToast(message){
   const toast = document.querySelector(".toaster-confirmed");
   clearTimeout(toastTimer);
   toast.textContent = message;
   toast.classList.remove("toast-visible");

   requestAnimationFrame(() => {
      toast.classList.add("toast-visible");
   });

   toastTimer = setTimeout(() => {
      toast.classList.remove("toast-visible");
   }, 2600);
}


/////////////////////////////////////////////////////////////////////////////////////////
///////                    PRODUCT INFO PAGE
/////////////////////////////////////////////////////////////////////////////////////////

/** 
 * Directs the user to the single product page (what you are currently viewing)
 * Allows the user to read specifications and product reviews
 * Allows the user to add the product to their cart.
 * @param {Object} product - The product specifically being displayed on the page.
 */
function directToProductInfoPage(product){
   // console.log(product);
   showPage("productDetail");

   const productBreadCrumbCategory = document.querySelector(".bread-crumbs-category");
   const productBreadCrumbTitle = document.querySelector(".bread-crumbs-product-title");

   productBreadCrumbCategory.textContent = formatCategory(product.category);
   
   productBreadCrumbTitle.textContent = product.title;
 
   
   // Checks if the main product detail container exists.
   const productDetailMain = document.querySelector(".product-detail-main");
   if (!productDetailMain) {
      throw new Error("Product detail content container was not found.");
   }
   // If they do exist, clear what is currently there to render the new selected product details.
   productDetailMain.replaceChildren();


   // Create the necessary elements and css to be rendered
   const productDetailImg = document.createElement("div");
   productDetailImg.classList.add("product-detail-image");
   const productImg = document.createElement("img");
   productImg.src = product.images[0];
   productImg.alt = product.title;
   productDetailImg.appendChild(productImg);

   const productDetailInfo = document.createElement("div");
   productDetailInfo.classList.add("product-detail-info");
   const innerProductDetailDiv = document.createElement("div");
   const productTitle = document.createElement("h1");
   productTitle.classList.add("detail-product-title");
   productTitle.textContent = product.title;

   const productCategory = document.createElement("p");
   productCategory.classList.add("detail-category");
   productCategory.textContent = product.category;

   const productPrice = document.createElement("p");
   productPrice.classList.add("detail-price");
   productPrice.textContent = `$${product.price}`;

   const productDescription = document.createElement("p");
   productDescription.classList.add("detail-intro");
   productDescription.textContent = product.description;

   const productTags = document.createElement("div");
   productTags.classList.add("product-tags");

   // Creates and adds tags from product into the HTML. If no tags exist on the product, simply add an empty list.
   for (const tag of Array.isArray(product.tags) ? product.tags : []) {
      const tagPill = document.createElement("span");
      tagPill.classList.add("product-tag");
      tagPill.textContent = tag;
      productTags.appendChild(tagPill);
   }

   const stockStatus = document.createElement("p");
   const isInStock = Number(product.stock) > 0;
   stockStatus.classList.add("product-stock", isInStock ? "in-stock" : "out-of-stock");
   stockStatus.textContent = isInStock
      ? `In stock (${product.stock} available)`
      : "Out of stock";

   const productMetaContainer = document.createElement("div");
   productMetaContainer.classList.add("product-meta");
   const productSKU = document.createElement("span");
   productSKU.textContent = product.sku;
   const divider = document.createElement("span");
   divider.innerHTML = "|";
   const productStars = document.createElement("span");
   productStars.classList.add("product-rating");
   
   productStars.append(
      generateStars(product.rating),
      document.createTextNode(` (${product.reviews?.length ?? 0} reviews)`)
   );
   

   // Button
   const productButton = document.createElement("form");
   productButton.classList.add("detail-add-form");
   const quantityLabel = document.createElement("label");
   quantityLabel.htmlFor = "detail-quantity";
   quantityLabel.textContent = "Quantity";

   const input = document.createElement("input");
   input.id = "detail-quantity";
   input.name = "quantity";
   input.type = "number";
   input.min = "1";
   input.value = String(product.quantity);
   
   // Checks that product stock is a valid number greater than zero. If so, it sets the quantity input's max value to that stock count.
   if (Number.isFinite(Number(product.stock)) && Number(product.stock) > 0) {
      input.max = String(product.stock);
   }
   // Triggers everytime the input field changes. Assigns product quantity based on selected amount from the specific product. 
   input.addEventListener("change", () => {
      const requestedQuantity = Number(input.value);
      const quantity = Math.max(1, requestedQuantity || 1); // Make sure the quantity is at least 1 (prevents quantity of 0 or any blank value from being accepted).
      const stock = Number(product.stock);
      // Ensures that the quantity does not exceed the stock.
      product.quantity = Number.isFinite(stock) && stock > 0
         ? Math.min(quantity, stock)
         : quantity;
      input.value = String(product.quantity);
   });

   const button = document.createElement("button");
   button.type = "button";
   button.textContent = "Add to Cart";
   // Adds product to shopping cart.
   button.addEventListener("click", () => addtoShoppingCart(product));

   productDetailInfo.appendChild(innerProductDetailDiv);
   innerProductDetailDiv.appendChild(productTitle);
   innerProductDetailDiv.appendChild(productCategory);
   innerProductDetailDiv.appendChild(productPrice);
   innerProductDetailDiv.appendChild(productDescription);
   innerProductDetailDiv.appendChild(productTags);
   innerProductDetailDiv.appendChild(stockStatus);
   productMetaContainer.appendChild(productSKU);
   productMetaContainer.appendChild(divider);
   productMetaContainer.appendChild(productStars);
   innerProductDetailDiv.appendChild(productMetaContainer);
   productDetailMain.appendChild(productDetailImg)
   productDetailMain.appendChild(productDetailInfo);
   productButton.append(quantityLabel, input, button);
   productDetailInfo.appendChild(productButton);

   // Specification Description.
   const specificationsPanel = document.querySelector(".description-panel");
   if (!specificationsPanel) {
      throw new Error("Product specifications panel was not found.");
   }
   specificationsPanel.replaceChildren();

   const specificationHeader = document.createElement("h2");
   specificationHeader.textContent = "Product Specifications";
   specificationsPanel.appendChild(specificationHeader);

   const dimensionText = product.dimensions
      ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm`
      : "Not provided";
   
      // Creates an array of specification contents
      const specifications = [
      ["Weight", product.weight == null ? "Not provided" : `${product.weight} kg`],
      ["Dimensions", dimensionText],
      ["Warranty", product.warrantyInformation || "Not provided"],
      ["Shipping information", product.shippingInformation || "Not provided"],
      ["Return policy", product.returnPolicy || "Not provided"]
   ];

   // Loops over each specficiation content and renders them 
   for (const [label, value] of specifications) {
      const paragraph = document.createElement("p");
      const labelElement = document.createElement("strong");
      labelElement.textContent = `${label}: `;
      paragraph.append(labelElement, document.createTextNode(value));
      specificationsPanel.appendChild(paragraph);
   }


   const reviewPanel = document.querySelector(".product-reviews-list");
   if (!reviewPanel) {
      throw new Error("Product reviews container was not found.");
   }
   reviewPanel.replaceChildren();

   // Both verifications to see if there are no reviews listed. Ptjerwose. add the existing review contents.
   if (!Array.isArray(product.reviews) || product.reviews.length === 0) {
      const noReviews = document.createElement("p");
      noReviews.textContent = "There are no reviews for this product";
      reviewPanel.appendChild(noReviews);
   } else {
      for (const review of product.reviews) {
         const productReviewContainer = document.createElement("article");
         productReviewContainer.classList.add("product-review");

         const reviewAuthor = document.createElement("p");
         reviewAuthor.classList.add("review-author");
         reviewAuthor.textContent = review.reviewerName;

         const reviewAuthorEmail = document.createElement("span");
         reviewAuthorEmail.classList.add("review-email");
         reviewAuthorEmail.textContent = review.reviewerEmail;
         reviewAuthor.appendChild(reviewAuthorEmail);

         const reviewStars = document.createElement("span");
         reviewStars.appendChild(generateStars(review.rating));

         const reviewDate = document.createElement("p");
         reviewDate.classList.add("review-date");
         
         // Used to convert raw ISO date format from list to a readable format. 
         const parsedReviewDate = new Date(review.date);
         const formattedReviewDate = new Intl.DateTimeFormat("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "UTC"
         }).format(parsedReviewDate);
         reviewDate.textContent = `Reviewed on ${formattedReviewDate}`;

         const reviewText = document.createElement("p");
         reviewText.classList.add("review-text");
         reviewText.textContent = review.comment;

         productReviewContainer.append(reviewAuthor, reviewStars, reviewDate, reviewText);
         reviewPanel.appendChild(productReviewContainer);
      }
   }

};

/**
 * Used for the homepage. Each time the page is loaded, add 6 random products from the products Array onto the HTML.
 */
function loadRandomProducts(){
   
   const shopButton = document.querySelector(".shop-button");
   shopButton.onclick = () => {
      showPage("browse");
   };

   // creates a copied array of the products, shuffling the products index positions inside
   const shuffledProducts = [...productsArray];
   for (let i = shuffledProducts.length - 1; i > 0; i--) {
      const randomIndex = Math.floor(Math.random() * (i + 1));
      [shuffledProducts[i], shuffledProducts[randomIndex]] =
         [shuffledProducts[randomIndex], shuffledProducts[i]];
   }

   // creates a copy of the shuffledProducts array of 6 products.
   const randomProducts = shuffledProducts.slice(0, 6);
   homePageContainerGrid.replaceChildren();

   // renders the 6 random products to be displayed.
   for (const product of randomProducts) {
      const article = document.createElement("article");
      article.classList.add("homepage-product-card");
      article.dataset.productId = String(product.id);

      const imageContainer = document.createElement("div");
      imageContainer.classList.add("homepage-product-image");

      const productImg = document.createElement("img");
      productImg.src = product.images[0];
      productImg.alt = product.title;
      imageContainer.append(productImg);

      const details = document.createElement("div");
      details.classList.add("homepage-product-details");

      const title = document.createElement("h2");
      title.textContent = product.title;

      const price = document.createElement("p");
      price.classList.add("homepage-product-price");
      price.textContent = `$${Number(product.price).toFixed(2)}`;

      const category = document.createElement("p");
      category.classList.add("homepage-product-category");
      category.textContent = product.category;

      details.append(title, price, category);

      const addToCartButton = document.createElement("button");
      addToCartButton.type = "button";
      addToCartButton.textContent = "Add to cart";
      addToCartButton.classList.add("homepage-add-to-cart");

      article.append(imageContainer, details, addToCartButton);
      homePageContainerGrid.append(article);
   }
};

// An event delegation for the randomly selected products displayed in the home page.
// Either directs the user to the product information page or adds the product to the cart if the "Add to cart" button has been clicked.
homePageContainerGrid.addEventListener("click", (event) => {
   // Searches for the closest element that matches the selector, starting from the clicked element and moving upwards through
   // its parents. 
   const clickedControl = event.target.closest("img, .homepage-add-to-cart");

   // Checks for whether the click is valid --> if it's null, the condition becomes true, or if the clicked element
   // belongs inside homepagecontainergrid. If either condition is true, it stops. 
   if (!clickedControl || !homePageContainerGrid.contains(clickedControl)) {
      return;
   }

   // Find the product cat that contains the clicked image or button.
   const productCard = clickedControl.closest(".homepage-product-card");
   // Find the matching product in the products Array using the product ID stored in the HTML
   const product = productsArray.find(
      item => String(item.id) === productCard?.dataset.productId
   );

   // If no matching product was found, stop.
   if (!product) {
      return;
   }

   // If the user clicked the Add to Cart button, add the product with a quantity of 1.
   if (clickedControl.matches(".homepage-add-to-cart")) {
   addtoShoppingCart(product, 1);
   // Otherwise, the user clicked the product image, so open its information page.
   } else {
      directToProductInfoPage(product);
   }
});
/////////////////////////////////////////////////////////////////////////////////////////
///////                    BROWSE SECTION
/////////////////////////////////////////////////////////////////////////////////////////


/**
 * Used to format the raw category text for a category name.
 * @param {*} category 
 * @returns the formatted category name.
 */
function formatCategory(category) {
   return category
         .split("-") // breaks string into an array of separate words
         // capitalizes the first letter through each word in the array and grabs the rest of the word starting from the second letter
         .map(word => word.charAt(0).toUpperCase() + word.slice(1)) 
         .join(" ");
}

// Used for the filtering process inside the filterProducts function.
let selectedCategories = [];
let selectedRatings = [];
let selectedProductName = "";
let selectedPriceCostUnder = "";
let selectedPriceCostOver = "";

function filterProducts(){

   // Finds the smallest rating selected by the user
   const minimumRating = selectedRatings.length > 0 // Used to check whether any ratings are selected. Therefore, if it'll be set to true if the array contains ratings.
      ? Math.min(...selectedRatings.map(Number)) // if true, find the smallest number array and convert it to a number for later logic.
      : null; // If not, pass it as null, indicating that the user has not selected any rating.

   // filters the products and assigns true or false based on findings. 
   displayedProducts = productsArray.filter(product => {
      const matchesCategory =
         selectedCategories.length === 0 || // true if no categories have been selected. 
         selectedCategories.includes(product.category); // True if the selected categories are included in the products
      
      // Returns true if any products whose letters match the user input
      const matchesName = product.title.toLowerCase().includes(selectedProductName);

      // Returns true if no rating has been selected OR if the product's rating is greater than or equal to the smallest rating.
      const matchesRating =
         minimumRating === null || Number(product.rating) >= minimumRating;

      // Returns true if user has no cost over OR if the product's price is greater than or equal to the inputted cost over.
      const matchesPriceOver = 
         selectedPriceCostOver === "" ||
         Number(product.price) >= Number(selectedPriceCostOver);

      // Returns true if user has no cost over OR if the product's price is lower than or equal to the inputted cost under.
      const matchesPriceUnder = 
         selectedPriceCostUnder === "" ||
         Number(product.price) <= selectedPriceCostUnder;

      // Matches all conditions that are true (found specific product(s)) or excludes it from being displayed if a single match is false.
      return matchesCategory && matchesName && matchesRating && matchesPriceOver && matchesPriceUnder;
   });

   currentPage = 1;
   renderPage();
};

function sortProducts(sortProductsOption){

   if (sortProductsOption === "product-name"){
      displayedProducts.sort((a, b) => (a.title.localeCompare(b.title)));

   } else if (sortProductsOption === "price-low-high"){
      displayedProducts.sort((a, b) => Number(a.price) - Number(b.price));

   } else if (sortProductsOption === "price-high-low"){
      displayedProducts.sort((a, b) => Number(b.price) - Number(a.price));

   } else if (sortProductsOption === "product-category"){
      displayedProducts.sort((a, b) => a.category.localeCompare(b.category));
   }
   
   currentPage = 1;
   renderPage();

};

function clearProductFilters(){
   document.querySelector(".browse-filter-form").reset();
   
   // https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/dispatchEvent
   const sortSelect = document.querySelector("#browseSort");
   sortSelect.value = "product-name";
   sortSelect.dispatchEvent(new Event("change"));

   
   selectedCategories = [];
   selectedRatings = [];
   selectedProductName = "";
   selectedPriceCostUnder = "";
   selectedPriceCostOver = "";

   filterProducts();

}

/**
 * Triggers everytime the browse page opens up. Renders the categories on to the side bar, creates event listeners for each 
 * input field (name, category, ratings, cost).
 * @returns Nothing. Meant to prevent the page from duplicating event listeners
 */
function initializeFilterOptions(){

   // Collects all separate categories into a list.
   const categories = new Set (
      productsArray.map(product => product.category)
   );

   // Used to prevent the initializeFilterOptions function from setting things up more than once. 
   // When the page opens the first time, it immediately gets set to true. Therefore, this will prevent eventlisteners from being 
   // duplicated everytime the page opens (cause its a function that triggers each time it opens).
   const categoryContainer = document.querySelector("#categoryFilter");
   if (categoryContainer.dataset.initialized === "true") {
      return;
   }
   categoryContainer.dataset.initialized = "true";

   // This section involves accessing the search input field for filtering the products.
   const searchInput = document.querySelector("#name-filter");

   // Triggers an event that calls the filter function everytime the input value changes.
   searchInput.addEventListener("input", () => {
      selectedProductName = searchInput.value.trim().toLowerCase();
      // Calls function to filter the selected ratings.
      filterProducts();
   });

   // This section involves accessing the rating input fields for filtering the products.
   const ratingContainer = document.querySelector("#starRatingContainer");

   ratingContainer.addEventListener("change", (event) => {
      if (event.target.matches("input[name='rating']")) {
         // This converts an array-like collection such as querySelectorAll to a regular JS array. 
         // also accepts a second argument (checkbox mapping). It retrieves its values (1, 4.3, etc).
         selectedRatings = Array.from(
            ratingContainer.querySelectorAll('input[name="rating"]:checked'), // Selects inputs with name rating and is currently checked.
            checkbox => checkbox.value
         );
         // Calls function to filter the selected ratings.
         filterProducts();
      }
   });

   // This section involves accessing the category input fields for filtering the products.
   categoryContainer.addEventListener("change", (event) => {
      // Creates a new JS array based on the categories the user has selected and extracts its values.
      if (event.target.matches("input[name='category']")) {
         selectedCategories = Array.from(
            categoryContainer.querySelectorAll("input[name='category']:checked"),
            checkbox => checkbox.value
         );
         // Calls function to filter the selected ratings.
         filterProducts();
      }
   });

   // Loops over each category item in the array and renders them into the document.
   for (const category of categories){

      const categoryLabel = document.createElement("label");
      categoryLabel.classList.add("filter-option");
      const categoryInput = document.createElement("input");
      categoryInput.type = "checkbox";
      categoryInput.name = "category";
      categoryInput.value = category;
      const categorySpan = document.createElement("span");
      categorySpan.textContent = formatCategory(category); // Passes raw category text to format the text (i.e., mens-shirt --> Mens Shirt)

      categoryLabel.append(categoryInput, categorySpan);
      categoryContainer.appendChild(categoryLabel);
   }

   // This section involves accessing products whose price is lower or over the inputted value.
   const priceFilterContainer = document.querySelector("#priceFilterContainer");

   priceFilterContainer.addEventListener("input", (event) => {
      if (event.target.matches("input[name='price-under']")){
         selectedPriceCostUnder = event.target.value;
      }

      if (event.target.matches("input[name='price-over']")){
         selectedPriceCostOver = event.target.value;
      };
      // Calls function to filter the selected pricings.
      filterProducts();
   });

   // Sorting products
   const sortProductContainer = document.querySelector("#browseSort");

   sortProductContainer.addEventListener("change", () => {
      const sortValue = sortProductContainer.value;
      
      sortProducts(sortValue);
   });

   const clearButton = document.querySelector(".clear-all-button");

   clearButton.addEventListener("click", clearProductFilters);


};


/**
 * The beginning of the execution.
 * Renders the products on the page.
 * Generates the random products to be displayed in the homepage.
 * 
 */
main()
   .then(() => {
      renderPage();
      loadRandomProducts(); // loads up random products 
      
   })
   .catch(error => console.log("Error loading JSON:", error));


});
