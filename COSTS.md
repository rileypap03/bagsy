# Eating-out estimates: switching to live prices

Today Bagsy uses typical prices for five places (Prague, Lisbon, Madeira, Copenhagen, Tenerife), stored in `_costs.js`.
They came from Numbeo on 30 Nov 2026. To cover any city and keep prices current, use Numbeo's official API.

## 1. Get an API key
- Go to https://www.numbeo.com/api/ and choose a plan. Check the price first: Bagsy needs only a few calls a month.
- You get one key. Never put it in the app's code, because anyone could read it there.

## 2. Keep the key on the server
Bagsy already has Supabase Edge Functions (that's how feedback emails reach you). Add one more:

- Supabase dashboard → Edge Functions → Secrets → add `NUMBEO_KEY`
- New function `city-costs`. Given a place name, it:
  1. checks a `city_costs` table for that city, and returns it if it's less than 30 days old
  2. otherwise calls `https://www.numbeo.com/api/city_prices?api_key=…&query=<place>&currency=GBP`
  3. picks four items: Meal at an Inexpensive Restaurant, Meal for Two at a Mid-Range Restaurant,
     Domestic Draft Beer, Cappuccino
  4. saves them to `city_costs` with today's date, and returns `{ name, coffee, lunch, dinner2, beer, checked }`

Caching means each city costs one API call a month, however many people plan a trip there.

## 3. Point the app at it
In `_costs.js`, `cityCosts(place)` looks the place up in the list. Change it so that when the place isn't
in the list, it calls the `city-costs` function and shows the card when the answer arrives.
The rest of the card (the four prices, Thrifty / Comfortable / Lavish, "Use £x") stays the same.
Keep the five built-in cities as a fallback for when you're offline.

## 4. Keep the label honest
The card already says where the numbers come from and when they were checked. With live data,
show the `checked` date from the function rather than the fixed "Nov 2026".

## How the daily figure is worked out (per person)
The card shows four boxes, Coffee, Lunch, Dinner and Drinks, which add up to the daily figure.
- Thrifty: a coffee, a cheap lunch, a cheap dinner, one drink
- Comfortable: a coffee, a cheap lunch, half a mid-range dinner for two, two drinks
- Lavish: comfortable × 1.5
