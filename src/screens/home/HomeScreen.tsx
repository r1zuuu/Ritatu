import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MacroConfirmSheet } from "../../components/MacroConfirmSheet";
import { useToast } from "../../components/Toast";
import { toDateKey } from "../../core/date";
import { getSectionByTime, isSection, type Section } from "../../core/section";
import { cacheMealsForDay, getCachedMealsForDay } from "../../data/mealRepository";
import type { MealDraft, MealEntry } from "../../data/types";
import { CUSTOM_PRODUCTS_KEY } from "../../data/developerRepository";
import { draftToFavorite, useFavorites } from "../../data/favoritesRepository";
import { useAuth } from "../../providers/AuthProvider";
import { useMeals } from "../../providers/MealsProvider";
import { useUserProfile } from "../../providers/UserProfileProvider";
import { colors } from "../../theme/colors";
import { AddFoodSheet } from "./AddFoodSheet";
import { CreateCustomSheet } from "./CreateCustomSheet";
import { DiaryView } from "./DiaryView";
import { FoodDetailSheet } from "./FoodDetailSheet";
import { QuickAddSheet } from "./QuickAddSheet";
import type { FoodItem } from "./types";

export const HomeScreen = () => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const insets = useSafeAreaInsets();
  const { dateOffset, setDateOffset, selectedDate, addMeal } = useMeals();
  const toast = useToast();
  // No toast on toggle: it would render under the open sheet. The heart
  // changing colour is the feedback.
  const { favorites, isFavorite, toggleFavorite } = useFavorites();
  const selectedKey = toDateKey(selectedDate);
  // null until the first read finishes. On a day change the previous list stays
  // for the few ms the local read takes: emptying it first would make the ring
  // run down to zero and back.
  const [loaded, setMeals] = useState<MealEntry[] | null>(null);
  const meals = useMemo(() => loaded ?? [], [loaded]);
  const [customProducts, setCustomProducts] = useState<FoodItem[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [addFoodSection, setAddFoodSection] = useState<Section | null>(null);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [showCreateCustom, setShowCreateCustom] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddSection, setQuickAddSection] = useState<Section | null>(null);
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);
  const lastAmountsRef = useRef<Map<string | number, string>>(new Map());
  const { add } = useLocalSearchParams<{ add?: string }>();

  // `/home?add=Obiad` opens the search sheet (scanner fallback).
  useEffect(() => {
    if (!add) return;
    setAddFoodSection(isSection(add) ? add : getSectionByTime());
    router.setParams({ add: undefined });
  }, [add]);

  // One loader for day changes, returns from the scanner/photo screens and
  // saves. The guard drops a slow read for a day the user already left.
  useFocusEffect(
    useCallback(() => {
      if (!user) return undefined;
      let active = true;
      void getCachedMealsForDay(user.uid, selectedDate).then((next) => {
        if (active) setMeals(next);
      });
      return () => { active = false; };
    }, [selectedKey, refreshKey, user]),
  );

  // The last section stays in the sheet titles while they animate closed,
  // instead of flashing "Dodaj do " with an empty name.
  const [sheetSection, setSheetSection] = useState<Section>(getSectionByTime());
  useEffect(() => {
    if (addFoodSection) setSheetSection(addFoodSection);
  }, [addFoodSection]);

  // On focus, not once: the tab stays mounted and Profile can wipe the list.
  useFocusEffect(
    useCallback(() => {
      void AsyncStorage.getItem(CUSTOM_PRODUCTS_KEY).then((value) => {
        try { setCustomProducts(value ? (JSON.parse(value) as FoodItem[]) : []); } catch { setCustomProducts([]); }
      });
    }, []),
  );

  const saveCustomProducts = useCallback(async (next: FoodItem[]) => {
    await AsyncStorage.setItem(CUSTOM_PRODUCTS_KEY, JSON.stringify(next));
    setCustomProducts(next);
  }, []);

  const handleAddConfirm = useCallback(async (food: FoodItem, amount: number, sectionOverride?: Section) => {
    if (!user) return;
    const section = sectionOverride ?? addFoodSection;
    if (!section) return;
    const pw = food.portionWeightG ?? 100;
    const weightG = food.per100 ? amount : amount * pw;
    const toPer100 = (total: number) => (food.per100 ? total : pw > 0 ? (total / pw) * 100 : 0);
    await addMeal({
      name: food.name,
      weightG,
      proteinPer100g: toPer100(food.protein),
      carbsPer100g: toPer100(food.carbs),
      fatPer100g: toPer100(food.fat),
      kcalPer100g: toPer100(food.calories),
      source: food.code ? "barcode" : food.oneTime ? "quick" : "manual",
      section,
      barcode: food.code ?? null,
      photoUrl: food.imageUrl ?? null,
    });
    setSelectedFood(null);
    setAddFoodSection(null);
    setRefreshKey((k) => k + 1);
  }, [addFoodSection, addMeal, user]);

  const handleEditMealSave = useCallback(async (draft: MealDraft) => {
    if (!user || !editingMeal) return;
    const updated = meals.map((m) =>
      m.id === editingMeal.id
        ? { ...m, name: draft.name, weightG: draft.weightG, proteinPer100g: draft.proteinPer100g, carbsPer100g: draft.carbsPer100g, fatPer100g: draft.fatPer100g, kcalPer100g: draft.kcalPer100g ?? m.kcalPer100g, section: draft.section ?? m.section }
        : m,
    );
    await cacheMealsForDay(user.uid, selectedDate, updated);
    setMeals(updated);
    setEditingMeal(null);
  }, [editingMeal, meals, selectedDate, user]);

  // No confirm dialog: the delete is instant and the toast offers an undo,
  // which is faster when intended and still safe when it was a slip.
  const handleEditMealDelete = useCallback(async () => {
    if (!user || !editingMeal) return;
    const removed = editingMeal;
    const day = selectedDate;
    const index = meals.findIndex((m) => m.id === removed.id);
    const updated = meals.filter((m) => m.id !== removed.id);
    await cacheMealsForDay(user.uid, day, updated);
    setMeals(updated);
    setEditingMeal(null);
    toast({
      message: `Usunięto: ${removed.name}`,
      action: {
        label: "Cofnij",
        onPress: () => {
          void (async () => {
            const current = await getCachedMealsForDay(user.uid, day);
            if (current.some((m) => m.id === removed.id)) return;
            const restored = [...current];
            restored.splice(Math.min(Math.max(index, 0), restored.length), 0, removed);
            await cacheMealsForDay(user.uid, day, restored);
            setRefreshKey((k) => k + 1);
          })();
        },
      },
    });
  }, [editingMeal, meals, selectedDate, toast, user]);

  // Memoized: the sheet resets its fields whenever the draft object changes,
  // so a fresh literal per render wiped the weight the user was typing.
  const editDraft = useMemo<MealDraft | null>(
    () =>
      editingMeal
        ? {
            name: editingMeal.name,
            weightG: editingMeal.weightG,
            proteinPer100g: editingMeal.proteinPer100g,
            carbsPer100g: editingMeal.carbsPer100g,
            fatPer100g: editingMeal.fatPer100g,
            kcalPer100g: editingMeal.kcalPer100g,
            source: editingMeal.source,
            section: editingMeal.section,
            barcode: editingMeal.barcode,
            photoUrl: editingMeal.photoUrl,
          }
        : null,
    [editingMeal],
  );

  return (
    <View style={[home.wrap, { paddingTop: insets.top }]}>
      <DiaryView
        meals={meals}
        ready={loaded !== null}
        dateOffset={dateOffset}
        currentDate={selectedDate}
        setDateOffset={setDateOffset}
        profile={profile}
        onAddFood={setAddFoodSection}
        onEditMeal={setEditingMeal}
      />

      <AddFoodSheet
        visible={addFoodSection !== null}
        section={sheetSection}
        uid={user.uid}
        customProducts={customProducts}
        favorites={favorites}
        onRemoveFavorite={(item) => void toggleFavorite(item)}
        onClose={() => setAddFoodSection(null)}
        onSelectFood={setSelectedFood}
        onDeleteCustom={(item) => void saveCustomProducts(customProducts.filter((p) => p.id !== item.id))}
        onOpenCreateCustom={() => setShowCreateCustom(true)}
        onQuickAdd={() => {
          setQuickAddSection(addFoodSection);
          setAddFoodSection(null);
          setShowQuickAdd(true);
        }}
        onScanBarcode={() => {
          const section = addFoodSection ?? "";
          setAddFoodSection(null);
          router.push({ pathname: "/add-meal/barcode", params: section ? { section } : undefined });
        }}
        onAnalyzePhoto={() => {
          const section = addFoodSection ?? "";
          setAddFoodSection(null);
          router.push({ pathname: "/add-meal/photo", params: section ? { section } : undefined });
        }}
      />

      <FoodDetailSheet
        visible={selectedFood !== null}
        food={selectedFood}
        section={sheetSection}
        lastAmounts={lastAmountsRef.current}
        favorite={selectedFood ? isFavorite(selectedFood) : false}
        onToggleFavorite={(food, amount) => void toggleFavorite({ ...food, defaultAmount: amount })}
        onClose={() => setSelectedFood(null)}
        onAdd={handleAddConfirm}
      />

      <CreateCustomSheet
        visible={showCreateCustom}
        onClose={() => setShowCreateCustom(false)}
        onSave={async (product) => {
          await saveCustomProducts([product, ...customProducts]);
          setShowCreateCustom(false);
          // Straight to the amount picker: the product was made to be logged.
          setSelectedFood(product);
        }}
      />

      <QuickAddSheet
        visible={showQuickAdd}
        section={quickAddSection ?? "Przekąska"}
        onClose={() => { setShowQuickAdd(false); setQuickAddSection(null); }}
        onConfirm={async (food) => {
          if (!quickAddSection) return;
          await handleAddConfirm(food, 1, quickAddSection);
          setShowQuickAdd(false);
          setQuickAddSection(null);
        }}
      />

      <MacroConfirmSheet
        visible={editingMeal !== null}
        draft={editDraft}
        editingMealId={editingMeal?.id}
        favorite={editingMeal ? isFavorite({ code: editingMeal.barcode, name: editingMeal.name }) : false}
        onToggleFavorite={(current) => void toggleFavorite(draftToFavorite(current))}
        onClose={() => setEditingMeal(null)}
        onConfirm={handleEditMealSave}
        onDelete={handleEditMealDelete}
      />
    </View>
  );
};

const home = StyleSheet.create({
  wrap: { backgroundColor: colors.background, flex: 1 },
});
