// The shadcn primitives keep their data-slot hooks, variants and pass-through
// props, which the showcase styles and the specimens rely on.
import { afterEach, describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { click, interact, render } from "@/test/render";
import { Badge } from "./badge";
import { Button } from "./button";
import { Separator } from "./separator";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table";
import { Textarea } from "./textarea";
import { Toggle } from "./toggle";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

afterEach(() => document.body.replaceChildren());

describe("shadcn primitives", () => {
  test("badge: a span by default, its variant classes, or its child as the element", () => {
    const plain = renderToStaticMarkup(<Badge>New</Badge>);
    expect(plain).toStartWith('<span data-slot="badge"');
    expect(plain).toContain("bg-primary");
    expect(renderToStaticMarkup(<Badge variant="outline">x</Badge>)).toContain("text-foreground");
    const asLink = renderToStaticMarkup(
      <Badge asChild>
        <a href="#x">Release notes</a>
      </Badge>,
    );
    expect(asLink).toMatch(/^<a [^>]*data-slot="badge"/);
  });

  test("button: variants and sizes, or its child as the element", () => {
    expect(renderToStaticMarkup(<Button size="sm">Go</Button>)).toContain('data-slot="button"');
    expect(renderToStaticMarkup(<Button variant="outline">Go</Button>)).toContain("border");
    expect(
      renderToStaticMarkup(
        <Button asChild>
          <a href="#y">y</a>
        </Button>,
      ),
    ).toStartWith("<a");
  });

  test("separator: horizontal and decorative unless told otherwise", () => {
    const html = renderToStaticMarkup(<Separator />);
    expect(html).toContain('data-orientation="horizontal"');
    expect(html).toContain('role="none"');
    expect(renderToStaticMarkup(<Separator orientation="vertical" decorative={false} />)).toContain(
      'aria-orientation="vertical"',
    );
  });

  test("table: every part carries its slot inside a scroll container", () => {
    const html = renderToStaticMarkup(
      <Table>
        <TableCaption>Cap</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>H</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>C</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>F</TableCell>
          </TableRow>
        </TableFooter>
      </Table>,
    );
    expect(html).toStartWith('<div data-slot="table-container"');
    for (const slot of ["table", "table-caption", "table-header", "table-head", "table-body", "table-row"]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
    expect(html).toContain('data-slot="table-footer"');
    expect(html).toContain('data-slot="table-cell"');
  });

  test("textarea: passes its props through", () => {
    expect(renderToStaticMarkup(<Textarea defaultValue="sql" rows={3} />)).toContain('rows="3"');
  });

  test("toggle: pressed state flips on click", async () => {
    const { container } = await render(<Toggle aria-label="Bold">B</Toggle>);
    const button = container.querySelector("button");
    expect(button?.getAttribute("data-state")).toBe("off");
    await interact(() => click(button));
    expect(button?.getAttribute("data-state")).toBe("on");
  });

  test("toggle group: items take the group's variant, size and spacing, and select one value", async () => {
    let picked = "";
    const { container } = await render(
      <ToggleGroup type="single" variant="outline" size="sm" spacing={2} onValueChange={(v) => (picked = v)}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b" variant="default" size="lg">
          B
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    const items = container.querySelectorAll('[data-slot="toggle-group-item"]');
    expect(items[1]?.getAttribute("data-variant")).toBe("outline");
    expect(items[1]?.getAttribute("data-size")).toBe("sm");
    expect(items[0]?.getAttribute("data-spacing")).toBe("2");
    await interact(() => click(items[1] ?? null));
    expect(picked).toBe("b");
    const bare = await render(
      <ToggleGroup type="multiple">
        <ToggleGroupItem value="x" variant="outline">
          X
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(bare.container.querySelector("[data-slot=toggle-group-item]")?.getAttribute("data-variant")).toBe("outline");
  });
});
