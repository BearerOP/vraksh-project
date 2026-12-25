import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Eye, Loader2 } from "lucide-react";
import CopyIcon from "@/components/CopyIcon";
import MobilePreview from "@/components/MobilePreview";
import PreviewDrawer from "@/components/tree/PreviewDrawer";
import { Button } from "@/components/ui/button";
import { type Page, useLinks } from "@/context/LinkContext";
import { useUsernameAvailability } from "@/hooks/use-username-availability";
import { createBranch, getBranches } from "@/lib/apis";
import { useCopy } from "@/lib/copy";
import { clearErrors, showError } from "@/lib/notify";
import {
  clearDraft,
  linkProblem,
  loadDraft,
  saveDraft,
  toDraftPage,
  toNewBranch,
  type TreeDraft,
} from "@/lib/onboarding-draft";
import { toPage, treeAddress, treeUrl } from "@/lib/tree";
import type { Branch } from "@/utils/types";
import StepLeaves from "./step-leaves";
import ProfileStep from "./steps/profile-step";
import SocialsStep from "./steps/socials-step";
import TemplateStep from "./steps/template-step";
import UsernameStep from "./steps/username-step";

const steps = [
  {
    label: "Name",
    title: "Name your tree",
    text: "This is the address you put in your bio.",
  },
  {
    label: "Template",
    title: "Pick a template",
    text: "You can change it, and every colour in it, whenever you like.",
  },
  {
    label: "Links",
    title: "Add your links",
    text: "One is enough to start. You can add more later.",
  },
  {
    label: "Profile",
    title: "Say who you are",
    text: "A picture and a line about you. Both can wait.",
  },
] as const;

const NAME = 0;
const LINKS = 2;
const LAST = steps.length - 1;

// Forward comes in from the right, back from the left. A `transform` string
// runs off the main thread, but MotionConfig does not turn it off for reduced
// motion, so the distance is 0 there.
const slide = {
  enter: (distance: number) => ({
    opacity: 0,
    transform: `translateX(${distance}px)`,
  }),
  rest: { opacity: 1, transform: "translateX(0px)" },
  leave: (distance: number) => ({
    opacity: 0,
    transform: `translateX(${-distance}px)`,
  }),
};

/** Seen once per tree, so this is the one place that arrives in stages. */
const arrive = (order: number) => ({
  className: "animate-slide-up",
  style: { animationDelay: `${order * 80}ms` },
});

const Done = ({ page }: { page: Page }) => {
  const { copied, copy } = useCopy();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => headingRef.current?.focus({ preventScroll: true }), []);

  return (
    <div className="max-w-xl">
      <div {...arrive(0)}>
        <span aria-hidden className="mb-6 block size-10 rounded-leaf bg-leaf" />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-balance text-3xl font-semibold tracking-tight outline-none [overflow-wrap:anywhere]"
        >
          {page.title} is live
        </h1>
      </div>
      <div {...arrive(1)}>
        <p className="mt-2 text-muted-foreground">
          Copy the address and put it in your bio.
        </p>
        <p className="mt-6 rounded-lg bg-accent px-4 py-3 font-medium text-accent-foreground [overflow-wrap:anywhere]">
          {treeAddress(page.title)}
        </p>
      </div>
      <div {...arrive(2)}>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            size="lg"
            className="min-w-44"
            onClick={() => copy(treeUrl(page.title))}
          >
            <CopyIcon copied={copied} />
            <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to={`/dashboard?page=${page.id}`}>Go to dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

const CreateBranchForm = ({ userId }: { userId: string }) => {
  const { setPages } = useLinks();
  const [draft, setDraft] = useState(() => loadDraft(userId));
  const [direction, setDirection] = useState(1);
  const [showProblems, setShowProblems] = useState(false);
  const [refusedName, setRefusedName] = useState<string>();
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Page>();
  // Continue was pressed while the name was still being checked.
  const [waiting, setWaiting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const distance = useReducedMotion() ? 0 : direction * 24;

  const { step } = draft;
  const checked = useUsernameAvailability(draft.name);
  const availability = draft.name === refusedName ? "taken" : checked;
  const nameReady = availability === "available" || availability === "unknown";

  useEffect(() => {
    if (!created) saveDraft(userId, draft);
  }, [created, draft, userId]);

  const update = (changes: Partial<TreeDraft>) =>
    setDraft((current) => ({ ...current, ...changes }));

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setShowProblems(false);
    setWaiting(false);
    update({ step: next });
    window.scrollTo({ top: 0 });
  };

  const create = async () => {
    setCreating(true);
    try {
      const { data } = await createBranch(toNewBranch(draft));
      let page = toPage(data.data);
      try {
        // The new tree comes back without its links, so read the list again.
        const trees = await getBranches();
        const pages = (trees.data as { branches: Branch[] }).branches.map(
          toPage,
        );
        page = pages.find(({ id }) => id === page.id) ?? page;
        setPages(pages);
      } catch {
        setPages((current) => [...current, page]);
      }
      clearDraft(userId);
      clearErrors();
      setCreated(page);
    } catch (error) {
      const { response } = error as {
        response?: { data?: { message?: string } };
      };
      if (response?.data?.message === "Branch name already exists") {
        setRefusedName(draft.name);
        goTo(NAME);
      } else {
        showError(
          "Your tree was not created. What you typed is still here, so try again."
        );
      }
    } finally {
      setCreating(false);
    }
  };

  const leaveNameStep = () => {
    if (nameReady) return goTo(step + 1);
    setShowProblems(true);
    nameRef.current?.focus();
  };

  useEffect(() => {
    if (!waiting || availability === "checking") return;
    setWaiting(false);
    leaveNameStep();
    // Only a new answer about the name moves this on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availability]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (creating) return;
    if (step === NAME) {
      if (availability === "checking") setWaiting(true);
      else leaveNameStep();
      return;
    }
    if (step === LINKS) {
      const wrong = draft.links.find(linkProblem);
      if (wrong) {
        setShowProblems(true);
        document.getElementById(`link-${wrong.key}-url`)?.focus();
        return;
      }
    }
    if (step < LAST) goTo(step + 1);
    // A draft can be reopened on a later step after its name was taken.
    else if (!nameReady && availability !== "checking") goTo(NAME);
    else create();
  };

  const preview = created ?? toDraftPage(draft, step < LAST);
  const { title, text } = steps[step];

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 gap-16 px-5 pb-28 pt-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-8 lg:pb-12 lg:pt-10">
      {created ? (
        <Done page={created} />
      ) : (
        <form noValidate onSubmit={submit} className="w-full max-w-xl">
          <div className="flex items-center justify-between gap-3">
            <StepLeaves
              steps={steps.map(({ label }) => label)}
              current={step}
              onGoTo={goTo}
            />
            <PreviewDrawer page={preview}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="lg:hidden"
              >
                <Eye />
                Preview
              </Button>
            </PreviewDrawer>
          </div>

          <div className="relative mt-8">
            <AnimatePresence
              mode="popLayout"
              initial={false}
              custom={distance}
              onExitComplete={() =>
                step !== NAME &&
                headingRef.current?.focus({ preventScroll: true })
              }
            >
              <motion.div
                key={step}
                custom={distance}
                variants={slide}
                initial="enter"
                animate="rest"
                exit="leave"
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              >
                <h1
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-balance text-3xl font-semibold tracking-tight outline-none"
                >
                  {title}
                </h1>
                <p className="mb-8 mt-2 text-muted-foreground">{text}</p>
                {step === 0 && (
                  <UsernameStep
                    ref={nameRef}
                    draft={draft}
                    update={(changes) => {
                      setWaiting(false);
                      update(changes);
                    }}
                    availability={availability}
                    showMissing={showProblems}
                  />
                )}
                {step === 1 && <TemplateStep draft={draft} update={update} />}
                {step === 2 && (
                  <SocialsStep
                    draft={draft}
                    update={update}
                    showProblems={showProblems}
                  />
                )}
                {step === 3 && <ProfileStep draft={draft} update={update} />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-10 flex gap-3 border-t bg-canvas p-4 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] lg:sticky lg:mt-6 lg:border-0 lg:px-0">
            {step > 0 && (
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => goTo(step - 1)}
                disabled={creating}
              >
                Back
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={creating}
              className="max-lg:flex-1"
            >
              {(creating || waiting) && <Loader2 className="animate-spin" />}
              {step < LAST
                ? "Continue"
                : creating
                  ? "Creating your tree…"
                  : "Create tree"}
            </Button>
          </div>
        </form>
      )}

      <aside aria-label="Preview" className="hidden lg:block">
        <div className="sticky top-10">
          <MobilePreview page={preview} />
        </div>
      </aside>
    </div>
  );
};

export default CreateBranchForm;
