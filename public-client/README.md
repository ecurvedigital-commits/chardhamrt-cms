# Public Client Integration Guide (`chardham-cms.js`)

Include `chardham-cms.js` in your existing static HTML pages (for example `index.html`) right before `</body>`:

```html
<script src="chardham-cms.js"></script>
<script>
  ChardhamCMS.init({
    apiBase: 'https://cms.chardhamrt.com',
    apiKey: 'cdrt_live_YOUR_PUBLIC_READ_KEY'
  });
</script>
```

> **Graceful Fallback:** If the API is unreachable or returns an error, `ChardhamCMS.init()` logs a warning and leaves all your existing static HTML untouched.

---

## 1. Scalar Fields (`data-cms`, `data-cms-src`, `data-cms-href`)

Add `data-cms` attributes to any heading, paragraph, link, or image:

```html
<span data-cms="hero.eyebrow">Haridwar’s Trusted Yatra Partner</span>
<h1 data-cms="hero.heading">Sacred Char Dham Yatra 2026</h1>
<p data-cms="hero.subheading">...</p>

<a data-cms-href="siteSettings.phone" href="tel:+917500311774">
  <span data-cms="siteSettings.phone">+917500311774</span>
</a>

<img data-cms-src="siteSettings.logo" src="images/logo.png" alt="Raghuvanshi Travels" />
```

---

## 2. Converting the Packages Grid

Keep your static package cards inside the container as fallback, and add one `<template data-cms-template>`:

```html
<div class="packages-grid" data-cms-list="featuredPackages">
  <template data-cms-template>
    <article class="package-card">
      <img data-cms-src="image" alt="" />
      <span class="badge" data-cms="badge"></span>
      <span class="code" data-cms="codeBadge"></span>
      <h3 data-cms="title"></h3>
      <p data-cms="shortDescription"></p>
      <a data-cms-href="pageLink">View Details</a>
    </article>
  </template>

  <!-- Existing static package cards stay here as fallback -->
</div>
```

---

## 3. Converting the FAQ Accordion

```html
<div class="faq-list" data-cms-list="faqSection.items">
  <template data-cms-template>
    <div class="faq-item">
      <button class="faq-question" data-cms="question"></button>
      <div class="faq-answer" data-cms-join="answerParagraphs"></div>
    </div>
  </template>

  <!-- Existing static FAQs stay here as fallback -->
</div>
```

---

## 4. Converting Testimonials

```html
<div class="testimonials-grid" data-cms-list="testimonialsSection.reviews">
  <template data-cms-template>
    <div class="review-card">
      <img data-cms-src="avatar" alt="" />
      <h4 data-cms="name"></h4>
      <span data-cms="city"></span>
      <strong data-cms="reviewTitle"></strong>
      <p data-cms="reviewBody"></p>
      <small data-cms="packageTaken"></small>
    </div>
  </template>

  <!-- Existing static testimonials stay here as fallback -->
</div>
```

---

## 5. Optional Server-Side Proxy (Hide API Key from Browser)

If you prefer not to expose `x-api-key` in browser JavaScript, proxy `/api/public/home` through your own server:

**PHP (`cms-proxy.php`):**
```php
<?php
header('Content-Type: application/json');
$ch = curl_init('https://cms.chardhamrt.com/api/public/home');
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_HTTPHEADER => ['x-api-key: cdrt_live_YOUR_PUBLIC_READ_KEY'],
]);
echo curl_exec($ch);
curl_close($ch);
```

**Node.js (Express):**
```js
app.get('/cms-home', async (req, res) => {
  const r = await fetch('https://cms.chardhamrt.com/api/public/home', {
    headers: { 'x-api-key': process.env.CMS_API_KEY },
  });
  res.status(r.status).json(await r.json());
});
```
