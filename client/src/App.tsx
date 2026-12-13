import { useEffect } from "react";
import { Provider } from "react-redux";
import { AppRouter } from "@/routes/AppRouter";
import { store } from "@/store";
import { fetchCurrentUser } from "@/store/slices/authSlice";
import { fetchServerCart } from "@/store/slices/cartSlice";
import { fetchPublicSiteSettings } from "@/store/slices/siteSettingsSlice";

function AppBootstrap() {
  useEffect(() => {
    void store.dispatch(fetchPublicSiteSettings());
    void store.dispatch(fetchCurrentUser()).then((res) => {
      if (fetchCurrentUser.fulfilled.match(res)) {
        void store.dispatch(fetchServerCart());
      }
    });
  }, []);

  return <AppRouter />;
}

export function App() {
  return (
    <Provider store={store}>
      <AppBootstrap />
    </Provider>
  );
}

export default App;
