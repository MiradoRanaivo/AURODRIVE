import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetailAurodrive } from './detail-aurodrive';

describe('DetailAurodrive', () => {
  let component: DetailAurodrive;
  let fixture: ComponentFixture<DetailAurodrive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailAurodrive],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailAurodrive);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
