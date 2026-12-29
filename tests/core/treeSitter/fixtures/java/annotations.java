@Entity
@Table(
    name = "cats"
)
class Cats {
    @Id
    @Column int id;
    @Override
    public String name(@Named String value) {
        @Local
        class Inner {}
        return value;
    }
}
enum Role {
    @Admin
    OWNER
}
@Model
record Cat(
    @Key int id) {}
interface Service {
    @Get
    String name();
}
class WithComment {
    void run() {
        @Visible
        int shown = 1; // keep this line
        @Hidden
        int hidden = 2;
        @SplitLocal
        int
        split = 3; // visible name
        @CommentLocal
        /* note
         */ int x = 1;
    }
}
