import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { officialSite } from '@/data/links'

export type PlaygroundAction = 'sign-in' | 'creator' | 'ai-convert'

const dialogCopy: Record<PlaygroundAction, { title: string; description: string }> = {
  'sign-in': {
    title: 'Sign in is not connected',
    description:
      'This local playground mirrors Photon’s public homepage. Authentication is not connected in this copy.',
  },
  creator: {
    title: 'Creator Center preview',
    description:
      'The visual entry point is ready for interaction experiments. Creator services are not connected in this local copy.',
  },
  'ai-convert': {
    title: 'AI Convert preview',
    description:
      'The visual entry point is ready for interaction experiments. Video conversion is not connected in this local copy.',
  },
}

interface PlaygroundDialogProps {
  action: PlaygroundAction | null
  onClose: () => void
}

export default function PlaygroundDialog({ action, onClose }: PlaygroundDialogProps) {
  const copy = action ? dialogCopy[action] : null

  return (
    <Dialog open={action !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="font-inter rounded-2xl border-gray-200 bg-white p-7 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-6 font-jost text-2xl font-medium leading-tight text-black">
            {copy?.title}
          </DialogTitle>
          <DialogDescription className="pt-2 text-base leading-6 text-gray-500">
            {copy?.description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-3 gap-3 sm:justify-start">
          <DialogClose className="inline-flex h-10 items-center justify-center rounded-lg bg-black px-5 font-jost font-medium text-white transition-opacity hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2">
            Back to playground
          </DialogClose>
          <a
            href={officialSite}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-black px-5 font-jost font-medium text-black transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            Open official Photon
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
