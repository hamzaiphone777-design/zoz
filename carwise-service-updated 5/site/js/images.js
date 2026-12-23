// Car photo sources, checked in this order for EVERY car (make + model + year):
// 1) IMAGE_LINKS: your own link per car. Most specific key wins:
//      "Make Model Year"  e.g. "Fiat Tipo 1.4 2019"
//      "Make Model"       e.g. "Fiat Tipo 1.4"
//      "Make Family"      e.g. "Fiat Tipo"
//    The value is any direct image URL (ends in .jpg/.png/.webp) or a file you uploaded, e.g. "images/fiat-tipo.jpg".
//    Tip: on Google Images click the photo, then "Copy image address" and paste it here.
// 2) Automatic: Wikimedia Commons, searched for that exact model and year (free, no key).
// 3) Wikipedia article photo for the model.
// 4) A drawn placeholder that shows the make AND model (never one shared picture for a whole brand).
const IMAGE_LINKS={
  // "Fiat Tipo":"https://example.com/fiat-tipo.jpg",
  // "Toyota Corolla 2.0 2021":"images/corolla-2021.jpg",
};
