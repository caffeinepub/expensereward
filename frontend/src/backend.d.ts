import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Badge {
    name: string;
    level: RewardLevel;
    timestamp: Time;
    percentage: number;
}
export type Time = bigint;
export interface PortfolioSummary {
    totalValue: number;
    assets: Array<Asset>;
    totalGainLoss: number;
}
export interface Asset {
    id: bigint;
    currentPrice: number;
    ticker?: string;
    purchasePrice: number;
    name: string;
    quantity: number;
    assetType: AssetType;
}
export interface RewardStatus {
    availableBudget: number;
    monthlyBudget: number;
    badges: Array<Badge>;
    totalSaved: number;
    points: bigint;
}
export interface Expense {
    id: bigint;
    date: Time;
    note?: string;
    category: Category;
    amount: number;
}
export interface UserProfile {
    name: string;
    email?: string;
}
export enum AssetType {
    realEstate = "realEstate",
    other = "other",
    cash = "cash",
    stock = "stock",
    crypto = "crypto"
}
export enum Category {
    other = "other",
    entertainment = "entertainment",
    food = "food",
    transport = "transport",
    housing = "housing",
    health = "health"
}
export enum RewardLevel {
    bronze = "bronze",
    gold = "gold",
    silver = "silver"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addAsset(name: string, ticker: string | null, assetType: AssetType, quantity: number, purchasePrice: number, currentPrice: number): Promise<Asset>;
    addExpense(amount: number, category: Category, date: Time, note: string | null): Promise<Expense>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteExpense(id: bigint): Promise<void>;
    getAllExpenses(user: Principal): Promise<Array<Expense>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPortfolioSummary(): Promise<PortfolioSummary>;
    getRewardStatus(): Promise<RewardStatus>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeAsset(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setMonthlyBudget(budget: number): Promise<void>;
    updateAsset(id: bigint, name: string, ticker: string | null, assetType: AssetType, quantity: number, purchasePrice: number, currentPrice: number): Promise<Asset>;
    updateExpense(id: bigint, amount: number, category: Category, date: Time, note: string | null): Promise<Expense>;
}
