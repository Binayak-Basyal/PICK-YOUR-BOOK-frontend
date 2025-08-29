import { Component, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-conformation',
  templateUrl: './conformation.component.html',
  styleUrls: ['./conformation.component.scss']
})
export class ConformationComponent {
  @Input() title: string = 'Are you sure?';
  @Input() message: string = 'Do you want to proceed with this action?';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}
