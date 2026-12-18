/*!
 * Adapted from the shadcn/ui Message, Bubble, Input Group, Item, and Button registry components.
 * https://github.com/shadcn-ui/ui/tree/main/apps/v4/registry/bases/base/ui
 *
 * MIT License
 * Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import type { ComponentProps } from "react"

import { Button, type ButtonActionProps } from "../button.js"

type Alignment = "start" | "end"
type BoxProps = ComponentProps<"div">

export function Message({ align = "start", ...props }: BoxProps & { align?: Alignment }) {
  return <div data-slot="message" data-align={align} {...props} />
}

export function MessageContent(props: BoxProps) {
  return <div data-slot="message-content" {...props} />
}

export function Bubble({
  align = "start", variant = "default", ...props
}: BoxProps & { align?: Alignment; variant?: "default" | "muted" | "outline" }) {
  return <div data-slot="bubble" data-align={align} data-variant={variant} {...props} />
}

export function BubbleContent(props: BoxProps) {
  return <div data-slot="bubble-content" {...props} />
}

// Keep the standalone chat stylesheet usable in apps without Tailwind.
export function AgentButton({ variant = "outline", ...props }: ButtonActionProps) {
  return <Button variant={variant} data-variant={variant} className="trellis-agent-button" {...props} />
}
