const express = require('express');
const router = express.Router();
const { expressjwt: jwt } = require('express-jwt');
const auth = jwt({
  secret:  process.env.JWT_SECRET,
  algorithms: ['HS256'], // default algorithm
  // userProperty: 'payload'
  userProperty: 'req.auth'
})
const ctrlLocations = require('../controllers/locations');
const ctrlReviews = require('../controllers/reviews');
const ctrlAuth = require('../controllers/authentication');
const cors = require('cors');

router.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:4200'
  ]
}));

// locations
router
  .route('/locations')
  .get(ctrlLocations.locationsListByDistance)
  .post(ctrlLocations.locationsCreate);
router
  .route('/locations/:locationid')
  .get(ctrlLocations.locationsReadOne)
  .put(ctrlLocations.locationsUpdateOne)
  .delete(ctrlLocations.locationsDeleteOne);

// reviews
router
  .route('/locations/:locationid/reviews')
  .post(auth, ctrlReviews.reviewsCreate);
router
  .route('/locations/:locationid/reviews/:reviewid')
  .get(ctrlReviews.reviewsReadOne)
  .put(auth, ctrlReviews.reviewsUpdateOne)
  .delete(auth, ctrlReviews.reviewsDeleteOne);

// map
router.get('/map', (req, res) => {
  const apiKey = process.env.GOOGLE_API_KEY;
  const { lat, lng } = req.query;

  if (!apiKey) {
    return res.status(500).json({ message: 'Map API key is not configured' });
  }

  if (
    typeof lat !== 'string' || !lat.trim() ||
    typeof lng !== 'string' || !lng.trim()
  ) {
    return res.status(400).json({ message: 'Coordinates are required' });
  }

  const latitude = Number(lat);
  const longitude = Number(lng);

  if (
    !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180
  ) {
    return res.status(400).json({ message: 'Invalid coordinates' });
  }

  const coordinates = `${latitude},${longitude}`;
  const googleUrl = new URL('https://maps.googleapis.com/maps/api/staticmap');

  googleUrl.search = new URLSearchParams({
    center: coordinates,
    zoom: '17',
    size: '400x350',
    markers: coordinates,
    scale: '2',
    key: apiKey
  }).toString();

  return res.redirect(302, googleUrl.toString());
});

// users
router.post('/register', ctrlAuth.register);
router.post('/login', ctrlAuth.login);

module.exports = router;