@Guard() // note
// between
@Controller('cats')
export class Cats {
  @Input() name = '';
  export
  @Key()
  x = 1; y = 2;
  @Post()
  @Roles(['admin'])
  create() {
    @LocalClass()
    class Inner {
      @Local()
      value = 1;
    }
  }
}
@Module({ // config
  // inside
  imports: [],
})
export class App {}
@Plain()
class Plain {
  @Call()
  run(@Body() body: string) {}
}
