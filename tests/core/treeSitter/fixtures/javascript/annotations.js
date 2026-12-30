@Guard() // note
// between
@Controller('cats')
export class Cats {
  @Input() name = '';
  @JsKey()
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
@First()
@Second() export class More {
  @Meta({
    hidden: true
  })
  run() {}
}
