import { RouterProvider } from "react-router/dom";
import { router } from "./router";

// Einstiegspunkt der App: gibt den Router (router.tsx) an React weiter.
// RouterProvider kommt aus "react-router/dom", der Variante für den Browser.
function App() {
  return <RouterProvider router={router} />;
}

export default App;
