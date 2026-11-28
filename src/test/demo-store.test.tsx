import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AskBolete } from "@/components/demo/ask";
import { ChangeForm } from "@/components/demo/change-form";
import { P101Flow } from "@/components/demo/p101-flow";
import { confirmChange, initialState } from "@/lib/demo/logic";
import { DemoProvider, useDemo } from "@/lib/demo/store";
import { DRAFT_OPENINGS } from "@/lib/demo/data";

const KEY = "mycelium-ops-demo-v1";
const loaded = () => ({
  ...initialState(),
  onboarded: true,
  sources: { drive: true, whatsapp: true },
});

function fromOtherTab(value: string, key = KEY) {
  const oldValue = localStorage.getItem(key);
  localStorage.setItem(key, value);
  fireEvent(
    window,
    new StorageEvent("storage", { key, oldValue, newValue: value, storageArea: localStorage }),
  );
}

function Controls() {
  const { state, resetVersion, update, reset } = useDemo();
  return (
    <>
      <output>
        {state.profile.name} · {resetVersion} · {state.stock["CO-1"]}
      </output>
      <button onClick={reset}>Restablecer</button>
      <button onClick={() => update((s) => confirmChange(s, "P-102", 30, s.profile.name))}>
        Reservar
      </button>
      <button onClick={() => update((s) => ({ ...s, sources: { drive: true, whatsapp: true } }))}>
        Cargar fuentes
      </button>
    </>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(KEY, JSON.stringify(loaded()));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("hidrata y recibe cambios sin eco, ignora claves ajenas, datos corruptos y versiones desconocidas", () => {
  const writes = vi.spyOn(Storage.prototype, "setItem");
  render(
    <DemoProvider>
      <Controls />
    </DemoProvider>,
  );
  expect(writes).not.toHaveBeenCalled();
  const other = loaded();
  other.profile.name = "Sofía";
  fromOtherTab(JSON.stringify(other));
  expect(screen.getByText("Sofía · 0 · 35")).toBeInTheDocument();
  fromOtherTab(JSON.stringify(loaded()), "otra-demo");
  for (const raw of ["{", "null", '{"version":2}', '{"version":1}']) fromOtherTab(raw);
  expect(screen.getByText("Sofía · 0 · 35")).toBeInTheDocument();
  // Six writes belong to the simulated writer. The listener made none.
  expect(writes).toHaveBeenCalledTimes(6);
});

it.each(["reserva duplicada", "reinicio"])(
  "revalida una acción pendiente tras un cambio remoto (%s)",
  (scenario) => {
    let flush!: () => void;
    vi.stubGlobal(
      "navigator",
      Object.create(navigator, {
        locks: {
          value: {
            request: (_key: string, fn: () => void) => {
              flush = fn;
              return Promise.resolve();
            },
          },
        },
      }),
    );
    render(
      <DemoProvider>
        <Controls />
      </DemoProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reservar" }));
    const other =
      scenario === "reinicio"
        ? { ...initialState(), resetVersion: 1 }
        : confirmChange(loaded(), "P-102", 30, "Sofía");
    fromOtherTab(JSON.stringify(other));
    act(() => flush());
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(other);
    expect(
      screen.getByText(scenario === "reinicio" ? "Diego · 1 · 35" : "Diego · 0 · 5"),
    ).toBeInTheDocument();
  },
);

it.each(["local", "remoto"])(
  "el reinicio %s limpia los formularios montados y las respuestas",
  (origin) => {
    render(
      <DemoProvider>
        <Controls />
        <P101Flow />
        <ChangeForm id="P-102" />
        <AskBolete />
      </DemoProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Preparar propuesta" }));
    fireEvent.change(screen.getByLabelText(/Saludo y explicación/), {
      target: { value: "Saludo anterior" },
    });
    fireEvent.change(screen.getByLabelText(/Nueva cantidad/), { target: { value: "25" } });
    fireEvent.click(screen.getByRole("button", { name: /Confirmar cambio y reserva/ }));
    fireEvent.click(screen.getByRole("button", { name: /A qué hora llega la reposición/ }));
    expect(screen.getByText(/No hay una hora de reposición confirmada/)).toBeInTheDocument();
    if (origin === "local") fireEvent.click(screen.getByRole("button", { name: "Restablecer" }));
    else fromOtherTab(JSON.stringify({ ...initialState(), resetVersion: 1 }));
    fireEvent.click(screen.getByRole("button", { name: "Cargar fuentes" }));
    expect(screen.queryByLabelText(/Saludo y explicación/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Preparar propuesta" }));
    expect(screen.getByLabelText(/Saludo y explicación/)).toHaveValue(DRAFT_OPENINGS[0]);
    expect(screen.getByLabelText(/Nueva cantidad/)).toHaveValue("30");
    expect(screen.queryByText(/Cambio confirmado:/)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Tu pregunta")).toHaveValue("");
    expect(screen.queryByText(/No hay una hora de reposición confirmada/)).not.toBeInTheDocument();
  },
);
