import { usePurgeStore } from "../stores/usePurgeStore";

export const useMonthPurge = () => {
  const {
    monthPreview,
    monthResult,
    monthLoading,
    monthError,
    getMonthPreview,
    purgeMonth,
    resetMonth,
  } = usePurgeStore();

  return {
    monthPreview,
    monthResult,
    monthLoading,
    monthError,
    getMonthPreview,
    purgeMonth,
    resetMonth,
  };
};
