@Component({})
export class Cmp implements OnInit {
  @Input() private readonly name!: string;
  static count = 0;
  #secret = 1;
  options: Options = {
    hidden: true,
  };
  @Bind()
  handle = async (
    { x }: Point,
  ) => { return x; };
  format = function named(x: number): string { return String(x); };
}
export const schema = z.object({
  hidden: z.string(),
});
export const store = create((set) => ({
  hidden: true,
}));
export const LIMIT: number = 10;
const local = 2;
namespace N {
  export const nested = 3;
}
