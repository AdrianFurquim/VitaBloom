import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context";
import RoutesComp from "./routes";

function App() {

  return (
    <BrowserRouter>
      <AuthProvider>
          <RoutesComp />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App;
