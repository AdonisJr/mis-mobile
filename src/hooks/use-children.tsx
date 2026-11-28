import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { fetchChildren } from '@/api/children';
import { readErrorMessage } from '@/api/client';
import { useAuth } from '@/hooks/use-auth';
import type { MobileChild } from '@/types/children';

const CHILDREN_LOAD_FAILED_MESSAGE = 'Could not load your children.';
export const NO_CHILDREN_MESSAGE =
  'No children are linked to your account yet. Please contact the school registrar.';
const SELF_SELECTION_KEY = 'self';

export type ChildSelection = {
  isParent: boolean;
  isReady: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  linkedChildren: MobileChild[];
  selectedChild: MobileChild | null;
  selectionKey: string;
  selectChild: (childId: number) => void;
  reload: () => void;
  refresh: () => void;
};

const ChildrenContext = createContext<ChildSelection | null>(null);

function keepSelectedChildId(currentId: number | null, linkedChildren: MobileChild[]): number | null {
  const isStillLinked = linkedChildren.some((child) => child.id === currentId);
  return isStillLinked ? currentId : (linkedChildren[0]?.id ?? null);
}

export function ChildrenProvider({ children }: PropsWithChildren) {
  const isParent = useAuth().role === 'parent';
  const [linkedChildren, setLinkedChildren] = useState<MobileChild[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(isParent);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sequence, setSequence] = useState(0);

  useEffect(() => {
    if (!isParent) return;
    let isCancelled = false;

    async function loadChildren() {
      try {
        const childList = await fetchChildren();
        if (isCancelled) return;
        setLinkedChildren(childList);
        setSelectedChildId((current) => keepSelectedChildId(current, childList));
        setErrorMessage(null);
      } catch (error) {
        if (isCancelled) return;
        setErrorMessage(readErrorMessage(error, CHILDREN_LOAD_FAILED_MESSAGE));
      }
      setIsLoading(false);
    }
    void loadChildren();

    return () => {
      isCancelled = true;
    };
  }, [isParent, sequence]);

  const selectedChild = linkedChildren.find((child) => child.id === selectedChildId) ?? null;

  function reload() {
    setIsLoading(true);
    setErrorMessage(null);
    setSequence((current) => current + 1);
  }

  function refresh() {
    setSequence((current) => current + 1);
  }

  return (
    <ChildrenContext.Provider
      value={{
        isParent,
        isReady: !isParent || selectedChild !== null,
        isLoading,
        errorMessage,
        linkedChildren,
        selectedChild,
        selectionKey: selectedChild ? `child-${selectedChild.id}` : SELF_SELECTION_KEY,
        selectChild: setSelectedChildId,
        reload,
        refresh,
      }}>
      {children}
    </ChildrenContext.Provider>
  );
}

export function useChildren(): ChildSelection {
  const childSelection = useContext(ChildrenContext);
  if (!childSelection) throw new Error('useChildren must be used inside ChildrenProvider');
  return childSelection;
}
