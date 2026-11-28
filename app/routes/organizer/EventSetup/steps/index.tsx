import type { ComponentType } from "react"

import type { SetupStepId } from "~/features/events/types"

import type { StepProps } from "../types"
import DetailsStep from "./DetailsStep"
import ModulesStep from "./ModulesStep"
import ParticipationStep from "./ParticipationStep"
import ReviewStep from "./ReviewStep"
import SubmissionsStep from "./SubmissionsStep"

/** Maps each wizard step to the component that renders its form. */
export const STEP_COMPONENTS: Record<SetupStepId, ComponentType<StepProps>> = {
  details: DetailsStep,
  participation: ParticipationStep,
  modules: ModulesStep,
  submissions: SubmissionsStep,
  review: ReviewStep,
}
