import {
  createContext,
  useContext,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { seed, type State } from "./domain";
import { validState } from "./validation";
export const STORAGE_KEY = "wilker-studio:v1";
export function readState(storage: Pick<Storage, "getItem">): {
  state: State;
  error: string;
} {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { state: seed(), error: "" };
    const value = JSON.parse(raw) as State;
    if (!validState(value)) throw Error();
    return { state: value, error: "" };
  } catch {
    return {
      state: seed(),
      error:
        "Não foi possível ler os dados locais. Exibimos a demonstração em modo de leitura, sem sobrescrever o armazenamento. Restaure a demonstração para continuar.",
    };
  }
}
export function writeState(storage: Pick<Storage, "setItem">, state: State) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}
type Store = {
  state: State;
  error: string;
  commit: (update: (s: State) => State) => boolean;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
export function StudioProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => {
    try {
      return readState(localStorage);
    } catch {
      return {
        state: seed(),
        error:
          "Armazenamento indisponível. Restaure a demonstração quando o navegador permitir o uso de dados locais.",
      };
    }
  });
  const [state, dispatch] = useReducer(
    (_s: State, next: State) => next,
    loaded.state,
  );
  const current = useRef(state);
  const [error, setError] = useState(loaded.error);
  const locked = useRef(!!loaded.error);
  function persist(next: State) {
    try {
      writeState(localStorage, next);
      current.current = next;
      dispatch(next);
      setError("");
      return true;
    } catch {
      setError(
        "Não foi possível salvar. O armazenamento pode estar cheio ou bloqueado. A alteração não foi aplicada; libere espaço e tente novamente.",
      );
      return false;
    }
  }
  function commit(update: (s: State) => State) {
    if (locked.current) return false;
    return persist(update(current.current));
  }
  function reset() {
    if (
      window.confirm(
        "Restaurar todos os dados fictícios? Suas alterações locais serão apagadas.",
      )
    ) {
      if (persist(seed())) {
        locked.current = false;
        window.location.hash = "/app/crm";
        window.location.reload();
      }
    }
  }
  return (
    <Context.Provider value={{ state, error, commit, reset }}>
      {children}
    </Context.Provider>
  );
}
export function useStudio() {
  const value = useContext(Context);
  if (!value) throw Error("StudioProvider ausente");
  return value;
}
