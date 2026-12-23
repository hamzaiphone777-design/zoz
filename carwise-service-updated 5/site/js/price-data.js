// Used-car prices from YallaMotor Egypt and Dubizzle Egypt. Filled automatically by tools/update-prices.js (see README-prices.md).
// rows["brand/model"][year] = { yalla:[median,lowest,highest,listings], dubizzle:[...] }  (EGP)
// It is empty until you run the update script, so the site never shows made-up prices.
const PRICE_DATA={updated:"",currency:"EGP",sources:{yalla:"YallaMotor Egypt",dubizzle:"Dubizzle Egypt"},rows:{}};
