import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router/dom";
import { queryClient } from "./api/queryClient";
import { router } from "./router";

// Einstiegspunkt der App.
// QueryClientProvider: stellt allen Seiten den Cache von TanStack Query bereit (api/queryClient.ts).
// RouterProvider: gibt den Router (router.tsx) an React weiter; kommt aus "react-router/dom", der Variante für den Browser.
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
