import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import LobbyPage from './pages/LobbyPage';
import MyBetsPage from './pages/MyBetsPage';
import ReferralPage from './pages/ReferralPage';
import SecurityPage from './pages/SecurityPage';
import { DepositPage, TransactionsPage, WithdrawPage } from './pages/WalletPages';
import AndarBaharPage from './pages/games/AndarBaharPage';
import AviatorPage from './pages/games/AviatorPage';
import CricketMatchPage from './pages/games/CricketMatchPage';
import CricketPage from './pages/games/CricketPage';
import DragonTigerPage from './pages/games/DragonTigerPage';
import HorseRacingPage from './pages/games/HorseRacingPage';
import LotteryPage from './pages/games/LotteryPage';
import MinesPage from './pages/games/MinesPage';
import RoulettePage from './pages/games/RoulettePage';
import TeenPattiPage from './pages/games/TeenPattiPage';
import VortexPage from './pages/games/VortexPage';
import WingoPage from './pages/games/WingoPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<LobbyPage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/register" element={<AuthPage defaultMode="register" />} />
            <Route path="/lottery" element={<LotteryPage />} />
            <Route path="/wingo" element={<WingoPage />} />
            <Route path="/andar-bahar" element={<AndarBaharPage />} />
            <Route path="/aviator" element={<AviatorPage />} />
            <Route path="/mines" element={<MinesPage />} />
            <Route path="/vortex" element={<VortexPage />} />
            <Route path="/teen-patti" element={<TeenPattiPage />} />
            <Route path="/dragon-tiger" element={<DragonTigerPage />} />
            <Route path="/roulette" element={<RoulettePage />} />
            <Route path="/horse-racing" element={<HorseRacingPage />} />
            <Route path="/sports/cricket" element={<CricketPage />} />
            <Route path="/sports/cricket/match/:id" element={<CricketMatchPage />} />
            <Route path="/my-bets" element={<MyBetsPage />} />
            <Route path="/wallet/deposit" element={<DepositPage />} />
            <Route path="/wallet/withdraw" element={<WithdrawPage />} />
            <Route path="/wallet/transactions" element={<TransactionsPage />} />
            <Route path="/referral" element={<ReferralPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
