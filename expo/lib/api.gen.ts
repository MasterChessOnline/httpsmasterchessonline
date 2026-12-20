// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface DeleteAccountOutput {
  deleted: boolean;
}
/** Permanently deletes the signed-in player's own account and personal data. */
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface GetMeOutput {
  name: string;
  rating: number;
  botRating: number;
  gamesPlayed: number;
  gamesWon: number;
  masterCoins: number;
  tokenDays: number;
  tokenSecondsToday: number;
}
/** The signed-in player's own profile and Master Token progress. */
export function getMe(): Promise<GetMeOutput> {
  return api.get<GetMeOutput>(`/api/public/me`);
}

export interface GetSiteOutput {
  homeUrl: string;
}
/** The public address of the MasterChess site, which the app shows inside its Home tab. */
export function getSite(): Promise<GetSiteOutput> {
  return api.get<GetSiteOutput>(`/api/public/site`);
}
