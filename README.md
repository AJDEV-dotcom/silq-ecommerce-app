# 🛍️ **Silq – Modern E-Commerce App**
<p align="center">
### Built with React Native · Expo · Firebase · TypeScript
</p>
<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" />
</p>

---

#### **Simple, Stylish, and Smart Shopping.**

A complete e-commerce app with authentication, cart, wishlist, checkout, and admin product management — powered by Firebase and built using Expo Router with beautiful animations.

</div>

---

## ✨ Features

### 👤 User Features

* 🔐 **Email & Password Authentication** (Firebase Auth)
* 🛍️ **Product Browsing** by categories and filters
* ❤️ **Wishlist Management** (syncs with Firestore)
* 🛒 **Cart System** with quantity & size options
* 💳 **Checkout Flow** with order creation
* 📦 **Order History** (track your purchases)
* 🙇 **Profile Screen** for user info & logout

### 🔧 Admin Features

* 🧑‍💼 **Role-based Access Control** (User / Admin)
* ➕ **Add Products** with image upload (Firebase Storage)
* ✏️ **Edit / Delete Products**
* 🗂️ **Product Management Dashboard**

### 💅 UI & UX

* Smooth animations with **Moti** & **Reanimated**
* Clean and responsive layout using **Expo Router**
* Minimal theme, modern icons, and **Poppins** font

---

## 🧱 Tech Stack

| Category         | Technology                                                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | [Expo (React Native)](https://expo.dev/)                                                                                                                             |
| Language         | [TypeScript](https://www.typescriptlang.org/)                                                                                                                        |
| Backend          | [Firebase Auth](https://firebase.google.com/docs/auth), [Firestore](https://firebase.google.com/docs/firestore), [Storage](https://firebase.google.com/docs/storage) |
| Navigation       | [Expo Router](https://expo.github.io/router/docs)                                                                                                                    |
| Animations       | [Moti](https://moti.fyi/), [Reanimated](https://docs.swmansion.com/react-native-reanimated/)                                                                         |
| State Management | React Context (Auth, Cart, Wishlist)                                                                                                                                 |
| Image Picker     | Expo Image Picker                                                                                                                                                    |
| Icons            | Expo Vector Icons                                                                                                                                                    |
| Fonts            | Google Fonts – Poppins                                                                                                                                               |

---

## 🗂️ Folder Structure

```
silq-app/
│
├── app/
│   ├── (auth)/               # Login / Signup screens
│   ├── (tabs)/               # Main user tabs (Home, Cart, Wishlist, Profile)
│   ├── (admin)/              # Admin dashboard (Add/Edit/Manage Products)
│   ├── product/[id].tsx      # Product details screen
│   ├── category/[name].tsx   # Category page
│   ├── checkout.tsx          # Checkout flow
│   ├── orders.tsx            # Order history
│   └── _layout.tsx           # App layout & navigation setup
│
├── components/               # Reusable UI components
├── context/                  # Auth, Cart, Wishlist contexts
├── constants/                # Theme, colors, fonts
├── firebase/                 # Firebase configuration
└── assets/                   # Images, icons
```

---

## ⚙️ Setup Instructions

### 1️⃣ Clone the repository

```bash
git clone https://github.com/<your-username>/silq-app.git
cd silq-app
```

### 2️⃣ Install dependencies

```bash
npm install
# or
yarn install
```

### 3️⃣ Configure Firebase

Edit `firebase/firebaseConfig.js` with your Firebase credentials:

```js
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

> ✅ Enable **Authentication**, **Firestore**, and **Storage** in Firebase Console.

### 4️⃣ Run the app

```bash
npx expo start
```

Then open it using:

* Expo Go app on your device, or
* Android Emulator / iOS Simulator

---

## 🔥 Firestore Collections

| Collection | Description                                         |
| ---------- | --------------------------------------------------- |
| `users`    | User profile, role (user/admin), wishlist, and cart |
| `products` | Product data: name, price, images, category, stock  |
| `orders`   | Orders with userId, items, total, and timestamps    |

---

## 🚀 Roadmap

* [ ] Integrate **Stripe / Razorpay** payments
* [ ] Add **Push Notifications** for order updates
* [ ] Enable **Product Reviews & Ratings**
* [ ] Implement **Password Reset & Email Verification**
* [ ] Add **Admin Analytics Dashboard**

---

## 🤝 Contributing

Pull requests are welcome!

1. Fork this repo
2. Create your branch → `git checkout -b feature/your-feature`
3. Commit → `git commit -m 'Add new feature'`
4. Push → `git push origin feature/your-feature`
5. Open a Pull Request 🚀

---

## 📸 Screenshots

| Home                               | Product                                  | Cart                               | Admin                                |
| ---------------------------------- | ---------------------------------------- | ---------------------------------- | ------------------------------------ |
| ![Home](https://github.com/user-attachments/assets/4b18a312-d66b-4efa-a639-c8b8c72b6d7e) | ![Product](https://github.com/user-attachments/assets/351bdac2-6632-4f78-8fc2-6e6cad6f3e88) | ![Cart](https://github.com/user-attachments/assets/db73930f-8736-4656-a606-7a41da452a61) | ![Admin](https://github.com/user-attachments/assets/565124b7-b1ad-4b1e-912a-7fb9bff751d2) |

---
<div align="center">

### 🛒 **Silq — Simple, Stylish, and Smart Shopping.**

Built with ❤️ using **React Native** and **Firebase**.

</div>

---

### 💬 About (for GitHub repo description)

> **Silq** is a production-ready React Native + Firebase e-commerce app featuring authentication, cart, wishlist, checkout, and admin product management — designed with Expo Router and Moti animations.
