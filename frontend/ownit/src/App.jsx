import Login from "./components/Login";
import Dashboard from "./components/dashboard";
import History from "./components/History";
import Ai from "./components/Ai";
import { Routes,Route } from "react-router-dom";
import Protected from "./components/Protected";
import Register from "./components/Register";
import NotFound from "./components/Notfound";



function App()
{
    return(
      <div>

        <Routes>
          <Route path = "/" element = { <Login /> } />
          <Route path = "/register" element = { <Register /> } />
          <Route element = { <Protected /> } >
            <Route path = "/dashboard" element = { <Dashboard /> } />
            <Route path = "/history" element = { <History /> } />
            <Route path = "/ai" element = { <Ai /> } />
          </Route>
          {/** 404 */}
          <Route path="*" element={ <NotFound /> } />
        </Routes>

      </div>
    );
}

export default App;