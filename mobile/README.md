# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Conectar desde un telefono

Expo Go puede conectarse a Metro por un tunel, pero la API necesita una direccion
accesible por separado. Para exponer el backend durante desarrollo, inicia un
tunel para el puerto 3000 (por ejemplo, con `ngrok http 3000`) y copia su URL
HTTPS de reenvio.

Crea `mobile/.env.local` con la URL del tunel y el prefijo `/api`:

```env
EXPO_PUBLIC_API_URL=https://tu-url-de-backend.ngrok-free.app/api
```

Reinicia Expo para cargar la variable:

```bash
npx expo start --tunnel ngrok --clear
```

La URL de `EXPO_PUBLIC_API_URL` es publica en el bundle de la app; no pongas
secretos ahi. Usa este tunel solo para desarrollo. Si el telefono llega a la PC
directamente por la red local, puedes omitir `.env.local`; por defecto se usa
`http://192.168.1.6:3000/api`.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
